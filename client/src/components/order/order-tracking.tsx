import type { ReactNode } from "react";

import { SHIPPING_METHOD_LABELS } from "@shared/constants/checkout";
import type { Messages } from "@shared/i18n/types";
import type { OrderTrackingDto } from "@shared/models/dto/order.dto";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { OrderItemList, OrderTotals } from "@/components/order/order-items";
import { OrderProgress } from "@/components/order/order-progress";
import { OrderTimeline } from "@/components/order/order-timeline";
import { PreorderNote } from "@/components/order/preorder-note";
import { CopyButton } from "@/components/ui/copy-button";
import { useMessages } from "@/i18n/messages";

// Đơn hàng nhìn từ phía khách (trang tra cứu): tiến trình, giao hàng, thanh toán, sản phẩm, lịch sử.

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2 px-4 py-4 sm:px-6">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  );
}

/** Câu nhắc thanh toán theo cách khách đã chọn. */
export function paymentHint(
  order: Pick<OrderTrackingDto, "paymentMethod" | "paymentStatus" | "status" | "totalVnd">,
  t: Messages,
): string | null {
  if (order.status === "cancelled" || order.status === "returned") return null;
  if (order.paymentMethod === "cod" && order.paymentStatus === "unpaid") {
    return t.order.payOnDelivery(t.format.vnd(order.totalVnd));
  }
  if (order.paymentMethod === "vietqr" && order.paymentStatus === "unpaid") {
    return t.order.awaitingTransfer;
  }
  return null;
}

export function OrderTracking({ order }: { order: OrderTrackingDto }) {
  const t = useMessages();
  const hint = paymentHint(order, t);

  return (
    <article aria-labelledby="tracking-title" className="flex flex-col border-t border-rule">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-4 sm:px-6">
        <div>
          <h2 id="tracking-title" className="flex flex-wrap items-center gap-x-2 text-xl font-bold">
            {t.order.order} <span className="font-mono">{order.code}</span>
          </h2>
          <p className="tabular font-mono text-xs text-mute">{t.order.placedAt(t.format.dateTime(order.createdAt))}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <OrderProgress status={order.status} events={order.events} />
      </div>

      <div className="grid border-b border-rule md:grid-cols-2">
        <div className="border-rule max-md:border-b md:border-r">
          <Panel title={t.order.delivery}>
            <p className="text-sm">
              {SHIPPING_METHOD_LABELS[order.shippingMethod]}
              {order.trackingNumber ? (
                <>
                  {` · ${t.order.trackingNumber} `}
                  <span className="font-mono">{order.trackingNumber}</span>
                  <CopyButton value={order.trackingNumber} label={t.copy.trackingNumber} className="ml-1" />
                </>
              ) : (
                <span className="text-mute"> · {t.order.noTrackingNumber}</span>
              )}
            </p>
            {order.preorderReleaseDate && (order.status === "pending" || order.status === "packing") && (
              <PreorderNote>{t.order.preorderNote(t.format.date(order.preorderReleaseDate))}</PreorderNote>
            )}
            {order.recipient && (
              <p className="text-sm text-mute">
                {order.recipient.fullName} · <span className="font-mono">{order.recipient.phoneMasked}</span> ·{" "}
                {order.recipient.province}
              </p>
            )}
          </Panel>
        </div>
        <Panel title={t.order.payment}>
          <p className="flex flex-wrap items-center gap-2 text-sm">
            {t.paymentMethods[order.paymentMethod]} <PaymentStatusBadge status={order.paymentStatus} />
          </p>
          {hint && <p className="text-sm">{hint}</p>}
        </Panel>
      </div>

      <section aria-labelledby="tracking-items">
        <h3 id="tracking-items" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
          {t.order.products}
        </h3>
        <OrderItemList items={order.items} linkTo="shop" />
        <OrderTotals {...order} />
      </section>

      <section aria-labelledby="tracking-history" className="border-t border-rule">
        <h3 id="tracking-history" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
          {t.order.history}
        </h3>
        <OrderTimeline events={order.events} />
      </section>
    </article>
  );
}
