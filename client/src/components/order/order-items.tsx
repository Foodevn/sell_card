import { Link } from "react-router";

import { SHIPPING_METHOD_LABELS, type ShippingMethodId } from "@shared/constants/checkout";
import { ROUTES } from "@shared/constants/routes";
import { orderItemSpec } from "@shared/lib/card";
import type { OrderItemDto } from "@shared/models/dto/order.dto";
import { CardArt } from "@/components/card/card-art";
import { Badge } from "@/components/ui/badge";
import { ConditionMeter } from "@/components/ui/condition-meter";
import { useMessages } from "@/i18n/messages";

// Danh sách sản phẩm trong đơn và bảng tiền. Mỗi dòng ghi rõ tình trạng / điểm grade:
// cùng một lá nhưng khác tình trạng là hai món hàng khác nhau khi soạn đơn.

/** Trang quản trị mở được cả hàng đang ẩn; cửa hàng thì chỉ hàng còn trong danh mục (có `art`). */
function productHref(item: OrderItemDto, linkTo: "shop" | "admin" | undefined): string | null {
  if (linkTo === "admin") return ROUTES.adminProduct(item.cardId);
  return linkTo === "shop" && item.art ? ROUTES.card(item.cardId) : null;
}

export function OrderItemList({ items, linkTo }: { items: OrderItemDto[]; linkTo?: "shop" | "admin" }) {
  const t = useMessages();
  return (
    <ul>
      {items.map((item) => {
        const href = productHref(item, linkTo);
        return (
          <li key={item.listingId} className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-rule px-4 py-3 sm:px-6">
            <span className="w-11">
              {item.art ? (
                <CardArt card={item.art} sizes="44px" />
              ) : (
                <span aria-hidden="true" className="block aspect-[5/7] border border-rule bg-cell" />
              )}
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              {href ? (
                <Link to={href} translate="no" className="truncate font-semibold hover:underline">
                  {item.name}
                </Link>
              ) : (
                <span translate="no" className="truncate font-semibold">
                  {item.name}
                </span>
              )}
              <span translate="no" className="truncate font-mono text-xs text-mute">
                {orderItemSpec(item, t)}
              </span>
              {item.gradeLabel ? (
                <Badge tone="slab" className="self-start">
                  {item.gradeLabel}
                </Badge>
              ) : item.condition ? (
                <ConditionMeter condition={item.condition} />
              ) : null}
              {item.preorderReleaseDate && (
                <Badge tone="accent" className="self-start">
                  {t.common.preorderOn(t.format.date(item.preorderReleaseDate))}
                </Badge>
              )}
            </span>
            <span className="flex flex-col items-end text-right">
              <span className="tabular font-semibold whitespace-nowrap">{t.format.vnd(item.lineTotalVnd)}</span>
              <span className="tabular font-mono text-xs whitespace-nowrap text-mute">
                {item.quantity} × {t.format.vnd(item.priceVnd)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function OrderTotals({
  subtotalVnd,
  shippingMethod,
  shippingFeeVnd,
  insuranceVnd,
  totalVnd,
}: {
  subtotalVnd: number;
  shippingMethod: ShippingMethodId;
  shippingFeeVnd: number;
  insuranceVnd: number;
  totalVnd: number;
}) {
  const t = useMessages();
  return (
    <dl className="flex flex-col gap-2 px-4 py-4 text-sm sm:px-6">
      <div className="flex justify-between gap-4">
        <dt>{t.order.subtotal}</dt>
        <dd className="tabular">{t.format.vnd(subtotalVnd)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt>{t.order.deliveryBy(SHIPPING_METHOD_LABELS[shippingMethod])}</dt>
        <dd className="tabular">{t.format.vnd(shippingFeeVnd)}</dd>
      </div>
      {insuranceVnd > 0 && (
        <div className="flex justify-between gap-4">
          <dt>{t.order.insurance}</dt>
          <dd className="tabular">{t.format.vnd(insuranceVnd)}</dd>
        </div>
      )}
      <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-ink pt-3">
        <dt className="font-semibold">{t.order.total}</dt>
        <dd className="tabular text-xl font-bold">{t.format.vnd(totalVnd)}</dd>
      </div>
    </dl>
  );
}
