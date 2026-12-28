"use client";

import Link from "next/link";
import { use, useState } from "react";
import { browser } from "react-dom";

import { CardArt } from "@/components/card/card-art";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { MAX_QUANTITY_PER_LINE, useCart, type CartLine } from "@/hooks/use-cart";
import { useCartCheck, type CartLineCheck } from "@/hooks/use-cart-check";
import { formatDate, formatVnd } from "@/lib/format";

// Giỏ hàng: trang trí tối thiểu, chỉ giữ màu nhấn và font (docs/spec.md, "Áp dụng theo từng trang").
// Giỏ nằm trong localStorage nên component chỉ render ở trình duyệt; bọc trong <Suspense>.

export function lineMeta(line: Pick<CartLine, "spec" | "condition" | "gradeLabel" | "preorderReleaseDate">): string {
  return [
    line.spec,
    line.gradeLabel ?? line.condition,
    line.preorderReleaseDate && `Pre-order, giao từ ${formatDate(line.preorderReleaseDate)}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Vì sao chưa đặt được dòng này với số lượng đang chọn; null nếu đặt được (hoặc chưa kiểm tra xong). */
function lineProblem(line: CartLine, check: CartLineCheck | undefined): string | null {
  if (!check) return null;
  if (!check.onSale) return "Đã ngừng bán. Xoá khỏi giỏ để đặt các món còn lại.";
  if (check.available === 0) return "Đã hết hàng. Xoá khỏi giỏ để đặt các món còn lại.";
  if (check.available < line.quantity) return `Chỉ còn ${check.available}. Giảm số lượng để đặt được.`;
  return null;
}

export function CartView() {
  use(browser("Giỏ hàng được lưu trong localStorage của trình duyệt."));
  const { lines, count, subtotalVnd, add, setQuantity, remove } = useCart();
  const checks = useCartCheck();
  const blocked = lines.some((line) => lineProblem(line, checks.get(line.listingId)) !== null);
  const [removed, setRemoved] = useState<CartLine | null>(null);

  const undo = removed && (
    <p role="status" className="flex flex-wrap items-center gap-x-3 border-b border-rule px-4 py-3 text-sm sm:px-6">
      Đã xoá {removed.name} khỏi giỏ.
      <button
        type="button"
        onClick={() => {
          const { quantity, ...line } = removed;
          add(line, quantity);
          setRemoved(null);
        }}
        className="min-h-11 font-semibold underline underline-offset-2"
      >
        Hoàn tác
      </button>
    </p>
  );

  if (lines.length === 0) {
    return (
      <>
        {undo}
        <div className="flex flex-col items-center gap-3 px-4 py-20 text-center">
          <p className="text-lg font-semibold">Giỏ hàng đang trống.</p>
          <p className="text-mute">Thêm thẻ từ trang danh mục, giỏ được giữ lại trên trình duyệt này.</p>
          <Link href={ROUTES.cards} className="btn-primary mt-2">
            Xem sản phẩm
          </Link>
        </div>
      </>
    );
  }

  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="lg:border-r lg:border-rule">
        {undo}
        <ul>
          {lines.map((line) => (
            <li key={line.listingId} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 border-b border-rule px-4 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:px-6">
              <Link href={ROUTES.card(line.cardId)} tabIndex={-1} aria-hidden="true">
                <CardArt card={line.art} sizes="80px" />
              </Link>
              <div className="flex min-w-0 flex-col gap-1">
                <Link href={ROUTES.card(line.cardId)} className="font-semibold hover:underline">
                  {line.name}
                </Link>
                <p className="font-mono text-xs break-words text-mute">{lineMeta(line)}</p>
                <p className="tabular text-sm">{formatVnd(line.priceVnd)} / sản phẩm</p>
                <CartLineNotice line={line} check={checks.get(line.listingId)} />
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <div role="group" aria-label={`Số lượng ${line.name}`} className="flex items-center border border-rule">
                    <button
                      type="button"
                      onClick={() => setQuantity(line.listingId, line.quantity - 1)}
                      disabled={line.quantity <= 1}
                      aria-label="Giảm 1"
                      className="grid size-11 place-items-center hover:bg-cell disabled:cursor-not-allowed disabled:text-rule"
                    >
                      <MinusIcon />
                    </button>
                    <output aria-live="polite" className="tabular w-8 text-center font-mono">
                      {line.quantity}
                    </output>
                    <button
                      type="button"
                      onClick={() => setQuantity(line.listingId, line.quantity + 1)}
                      disabled={line.quantity >= Math.min(MAX_QUANTITY_PER_LINE, checks.get(line.listingId)?.available ?? Infinity)}
                      aria-label="Thêm 1"
                      className="grid size-11 place-items-center hover:bg-cell disabled:cursor-not-allowed disabled:text-rule"
                    >
                      <PlusIcon />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      remove(line.listingId);
                      setRemoved(line);
                    }}
                    className="min-h-11 px-1 text-sm text-mute underline underline-offset-2 hover:text-ink"
                  >
                    Xoá
                  </button>
                  {line.quantity >= MAX_QUANTITY_PER_LINE && (
                    <span className="text-xs text-mute">Tối đa {MAX_QUANTITY_PER_LINE} mỗi đơn</span>
                  )}
                </div>
              </div>
              <p className="tabular col-start-2 font-bold sm:col-start-3 sm:text-right">
                {formatVnd(line.priceVnd * line.quantity)}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <aside aria-labelledby="summary-title" className="flex flex-col gap-4 px-4 py-6 sm:px-6 lg:sticky lg:top-[var(--header-h)] lg:self-start">
        <h2 id="summary-title" className="font-semibold">
          Tóm tắt đơn hàng
        </h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt>Tạm tính ({count} sản phẩm)</dt>
            <dd className="tabular">{formatVnd(subtotalVnd)}</dd>
          </div>
          <div className="flex justify-between gap-4 text-mute">
            <dt>Phí giao hàng</dt>
            <dd>Tính ở bước sau</dd>
          </div>
        </dl>
        <div className="flex items-baseline justify-between border-t border-ink pt-3">
          <span className="font-semibold">Tổng tạm tính</span>
          <span className="tabular text-2xl font-bold">{formatVnd(subtotalVnd)}</span>
        </div>
        {blocked ? (
          <>
            <button type="button" disabled className="btn-primary w-full">
              Tiến hành thanh toán
            </button>
            <p className="text-sm text-sold">Có món chưa đặt được, xem ghi chú ở từng món.</p>
          </>
        ) : (
          <Link href={ROUTES.checkout} className="btn-primary w-full">
            Tiến hành thanh toán
          </Link>
        )}
        <Link href={ROUTES.cards} className="text-center text-sm underline underline-offset-2">
          Tiếp tục mua
        </Link>
      </aside>
    </div>
  );
}

function CartLineNotice({ line, check }: { line: CartLine; check: CartLineCheck | undefined }) {
  const problem = lineProblem(line, check);
  const previous = check?.previousPriceVnd ?? null;
  return (
    <div role="status" className="text-sm">
      {problem ? (
        <p className="font-medium text-sold">{problem}</p>
      ) : (
        previous !== null && previous !== line.priceVnd && <p>Giá vừa đổi, trước đó là {formatVnd(previous)}.</p>
      )}
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div aria-busy="true" className="px-4 py-16 text-center font-mono text-sm text-mute">
      Đang mở giỏ hàng…
    </div>
  );
}
