"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ConditionMeter } from "@/components/ui/condition-meter";
import { CARD_CONDITION_LABELS } from "@/constants/card-conditions";
import { ROUTES } from "@/constants/routes";
import { MAX_QUANTITY_PER_LINE, useCart } from "@/hooks/use-cart";
import { cardSpecLine } from "@/lib/card";
import { cx, formatDate, formatVnd } from "@/lib/format";
import type { CardDetailDto, ListingDto, StockState } from "@/models/dto/card.dto";

const STOCK_TEXT: Record<StockState, string> = {
  in: "Còn hàng",
  low: "Sắp hết",
  out: "Hết hàng",
};

const STOCK_CLASS: Record<StockState, string> = {
  in: "text-stock",
  low: "text-stock",
  out: "text-sold",
};

function defaultListing(card: CardDetailDto): ListingDto | undefined {
  const available = card.listings.filter((listing) => listing.stock !== "out");
  return (
    available.find((listing) => listing.condition === card.condition && listing.priceVnd === card.priceVnd) ??
    available[0] ??
    card.listings[0]
  );
}

// Chọn tình trạng (mỗi tình trạng có giá và tồn kho riêng) rồi thêm vào giỏ.
export function ListingPicker({ card }: { card: CardDetailDto }) {
  const groupName = useId();
  const [selectedId, setSelectedId] = useState(() => defaultListing(card)?.id);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const { lines, add } = useCart();

  const selected = card.listings.find((listing) => listing.id === selectedId);
  const inCart = lines.find((line) => line.listingId === selectedId)?.quantity ?? 0;
  const atLimit = inCart >= MAX_QUANTITY_PER_LINE;
  const soldOut = !selected || selected.stock === "out";
  const isPreorder = card.preorderReleaseDate !== null;
  const hasConditions = card.listings.some((listing) => listing.condition !== null);

  function handleAdd() {
    if (!selected || soldOut || atLimit) return;
    add({
      listingId: selected.id,
      cardId: card.id,
      name: card.name,
      spec: cardSpecLine(card),
      condition: selected.condition,
      gradeLabel: card.grade ? `${card.grade.company} ${card.grade.score}` : null,
      preorderReleaseDate: card.preorderReleaseDate,
      priceVnd: selected.priceVnd,
      art: {
        id: card.id,
        name: card.name,
        productType: card.productType,
        setCode: card.setCode,
        setName: card.setName,
        number: card.number,
        rarity: card.rarity,
        language: card.language,
        art: card.art,
        finish: card.finish,
        grade: card.grade,
        imageUrl: card.imageUrl,
      },
    });
    const label = selected.condition ? `${card.name} (${selected.condition})` : card.name;
    setJustAdded(`Đã thêm ${label} vào giỏ.`);
  }

  return (
    <div className="flex flex-col">
      {hasConditions && (
        <fieldset className="border-b border-rule">
          <legend className="sr-only">Chọn tình trạng</legend>
          <p aria-hidden="true" className="px-4 pt-4 pb-2 text-sm font-semibold sm:px-6">
            Tình trạng
          </p>
          <div className="flex flex-col">
            {card.listings.map((listing) => {
              const out = listing.stock === "out";
              const checked = listing.id === selectedId;
              return (
                <label
                  key={listing.id}
                  className={cx(
                    "flex min-h-14 items-center gap-3 border-t border-rule px-4 sm:px-6",
                    out ? "cursor-not-allowed text-mute" : "cursor-pointer hover:bg-cell",
                    checked && "bg-cell shadow-[inset_3px_0_0_var(--color-accent)]",
                  )}
                >
                  <input
                    type="radio"
                    name={groupName}
                    value={listing.id}
                    checked={checked}
                    disabled={out}
                    onChange={() => {
                      setSelectedId(listing.id);
                      setJustAdded(null);
                    }}
                    className="size-4 accent-ink"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    {listing.condition && <ConditionMeter condition={listing.condition} />}
                    <span className="truncate text-xs text-mute">
                      {listing.condition ? CARD_CONDITION_LABELS[listing.condition] : ""}
                    </span>
                  </span>
                  <span className={cx("font-mono text-xs", STOCK_CLASS[listing.stock])}>
                    {STOCK_TEXT[listing.stock]}
                  </span>
                  <span className="tabular w-28 text-right font-semibold">{formatVnd(listing.priceVnd)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <p className="tabular text-3xl leading-none font-bold sm:text-4xl">
            {selected ? formatVnd(selected.priceVnd) : "—"}
          </p>
          {selected && (
            <p className={cx("font-mono text-sm", STOCK_CLASS[selected.stock])}>
              {isPreorder ? `Phát hành ${formatDate(card.preorderReleaseDate!)}` : STOCK_TEXT[selected.stock]}
            </p>
          )}
        </div>

        <button type="button" onClick={handleAdd} disabled={soldOut || atLimit} className="btn-primary w-full">
          {soldOut
            ? "Hết hàng ở tình trạng này"
            : atLimit
              ? `Tối đa ${MAX_QUANTITY_PER_LINE} mỗi khách`
              : isPreorder
                ? "Đặt trước"
                : "Thêm vào giỏ"}
        </button>

        <p role="status" className="min-h-6 text-sm">
          {justAdded && (
            <>
              {justAdded}{" "}
              <Link href={ROUTES.cart} className="font-semibold underline underline-offset-2">
                Xem giỏ hàng
              </Link>
            </>
          )}
          {!justAdded && inCart > 0 && <span className="text-mute">Đã có {inCart} trong giỏ.</span>}
        </p>
      </div>
    </div>
  );
}
