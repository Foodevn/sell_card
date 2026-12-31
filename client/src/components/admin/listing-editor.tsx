import { useState, useTransition, type FormEvent } from "react";

import { CARD_CONDITION_LABELS, CARD_CONDITIONS, type CardCondition } from "@shared/constants/card-conditions";
import { cx } from "@shared/lib/format";
import { parseVndInput } from "@shared/lib/validation";
import type { AdminListingDto, AdminProductDto, StockChangeDto } from "@shared/models/dto/product.dto";
import { FormNotice } from "@/components/ui/form-notice";
import { useAdminProductActions, type ProductActionResult } from "@/hooks/use-admin-product-actions";
import { useRefresh } from "@/hooks/use-refresh";
import { useAdminMessages } from "@/i18n/messages";

// Giá và tồn kho từng tình trạng. Tồn kho chỉ cộng / trừ (nhập hàng, kiểm kho), không gõ đè số mới:
// đơn có thể vừa đặt trong lúc nhân viên đang mở trang.

const inputClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base font-normal";
const labelClass = "flex flex-col gap-1 text-xs font-semibold";

type Notice = { message: string; tone: "error" | "success" };

const STOCK_MODES = ["purchase", "add", "remove"] as const;
type StockMode = (typeof STOCK_MODES)[number];

export function ListingEditor({ product }: { product: AdminProductDto }) {
  const { admin } = useAdminMessages();
  const used = new Set(product.listings.map((listing) => listing.condition));
  const missing = product.productType === "single" ? CARD_CONDITIONS.filter((condition) => !used.has(condition)) : [];

  return (
    <section aria-labelledby="listings-title" className="border-b border-rule">
      <h2 id="listings-title" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
        {admin.products.priceAndStock}
      </h2>
      <ul className="divide-y divide-rule">
        {product.listings.map((listing) => (
          <ListingRow key={listing.id} productId={product.id} listing={listing} />
        ))}
      </ul>
      {missing.length > 0 && <AddCondition key={missing.join()} productId={product.id} conditions={missing} />}
    </section>
  );
}

/** Chạy một thao tác, hiện kết quả, thành công thì đọc lại trang. */
function useRunner() {
  const refresh = useRefresh();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ProductActionResult>, success: string, onSuccess?: () => void) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) await refresh();
      startTransition(() => {
        setNotice(result.ok ? { message: success, tone: "success" } : { message: result.error, tone: "error" });
        if (result.ok) onSuccess?.();
      });
    });
  }

  return { notice, setNotice, pending, run };
}

function ListingRow({ productId, listing }: { productId: string; listing: AdminListingDto }) {
  const t = useAdminMessages();
  const text = t.admin.product;
  const actions = useAdminProductActions();
  const { notice, setNotice, pending, run } = useRunner();
  const [mode, setMode] = useState<StockMode>("purchase");
  const label = listing.condition ?? text.onlyOption;

  function onSavePrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceVnd = parseVndInput(String(new FormData(event.currentTarget).get("price")));
    if (!priceVnd) return setNotice({ message: text.priceInvalid(null), tone: "error" });
    run(
      () => actions.saveListing(productId, { condition: listing.condition, priceVnd, isActive: listing.isActive }),
      text.priceSaved(t.format.vnd(priceVnd)),
    );
  }

  function onChangeStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const amount = parseVndInput(String(data.get("quantity")));
    if (!amount) return setNotice({ message: text.quantityInvalid, tone: "error" });
    const cost = String(data.get("cost") ?? "").trim();
    const unitCostVnd = cost ? parseVndInput(cost) : null;
    if (cost && unitCostVnd === null) return setNotice({ message: text.costInvalid(null), tone: "error" });

    const change: StockChangeDto = {
      listingId: listing.id,
      type: mode === "purchase" ? "purchase" : "adjustment",
      quantity: mode === "remove" ? -amount : amount,
      unitCostVnd,
      note: String(data.get("note") ?? "").trim() || null,
    };
    run(
      () => actions.adjustStock(productId, change),
      mode === "remove" ? text.stockRemoved(amount) : text.stockAdded(amount),
      () => form.reset(),
    );
  }

  return (
    <li aria-label={label} className="flex flex-col gap-4 px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className={cx("font-semibold", !listing.isActive && "text-mute")}>
          {listing.condition ? `${listing.condition} · ${CARD_CONDITION_LABELS[listing.condition]}` : t.format.vnd(listing.priceVnd)}
          {!listing.isActive && ` ${text.hiddenOption}`}
        </p>
        <p className="tabular font-mono text-sm">
          <span className={cx("font-semibold", listing.available <= 0 && "text-sold")}>{text.available(listing.available)}</span>
          <span className="text-mute"> {text.inStockReserved(listing.stock, listing.reserved)}</span>
        </p>
      </div>

      <form onSubmit={onSavePrice} className="flex flex-wrap items-end gap-2">
        <label className={cx(labelClass, "w-full sm:w-48")}>
          {text.priceUnit}
          <input
            key={listing.priceVnd}
            name="price"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={t.format.number(listing.priceVnd)}
            className={inputClass}
          />
        </label>
        <button type="submit" disabled={pending} className="btn-secondary min-h-11 px-4">
          {text.savePrice}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(
              () =>
                actions.saveListing(productId, {
                  condition: listing.condition,
                  priceVnd: listing.priceVnd,
                  isActive: !listing.isActive,
                }),
              listing.isActive ? text.optionHidden : text.optionShown,
            )
          }
          className="min-h-11 px-2 text-sm text-mute underline underline-offset-2 hover:text-ink"
        >
          {listing.isActive ? text.hideOption : text.sellAgain}
        </button>
      </form>

      <form onSubmit={onChangeStock} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[13rem_6rem_minmax(0,1fr)_auto]">
        <label className={cx(labelClass, "max-sm:col-span-2")}>
          {text.changeStock}
          <select value={mode} onChange={(event) => setMode(event.target.value as StockMode)} className={inputClass}>
            {STOCK_MODES.map((value) => (
              <option key={value} value={value}>
                {text.stockModes[value]}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          {text.quantity}
          <input name="quantity" required inputMode="numeric" autoComplete="off" className={inputClass} />
        </label>
        {mode === "purchase" ? (
          <label key="cost" className={labelClass}>
            {text.unitCost}
            <input name="cost" inputMode="numeric" autoComplete="off" className={inputClass} />
          </label>
        ) : (
          <label key="note" className={labelClass}>
            {t.admin.reason}
            <input name="note" required maxLength={300} autoComplete="off" placeholder={text.reasonExample} className={inputClass} />
          </label>
        )}
        <button type="submit" disabled={pending} className="btn-secondary min-h-11 px-4 max-sm:col-span-2">
          {text.updateStock}
        </button>
      </form>

      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </li>
  );
}

function AddCondition({ productId, conditions }: { productId: string; conditions: CardCondition[] }) {
  const { admin } = useAdminMessages();
  const text = admin.product;
  const actions = useAdminProductActions();
  const { notice, setNotice, pending, run } = useRunner();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const priceVnd = parseVndInput(String(data.get("price")));
    if (!priceVnd) return setNotice({ message: text.priceInvalid(null), tone: "error" });
    const condition = data.get("condition") as CardCondition;
    run(() => actions.saveListing(productId, { condition, priceVnd, isActive: true }), text.conditionAdded(condition));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 border-t border-rule px-4 py-4 sm:px-6">
      <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[13rem_12rem_auto] sm:justify-start">
        <label className={labelClass}>
          {text.addCondition}
          <select name="condition" className={inputClass}>
            {conditions.map((condition) => (
              <option key={condition} value={condition}>
                {condition} · {CARD_CONDITION_LABELS[condition]}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          {text.priceUnit}
          <input name="price" required inputMode="numeric" autoComplete="off" className={inputClass} />
        </label>
        <button type="submit" disabled={pending} className="btn-secondary min-h-11 px-4 max-sm:col-span-2">
          {text.addShort}
        </button>
      </div>
      <p className="text-xs text-mute">{text.addConditionHint}</p>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}
