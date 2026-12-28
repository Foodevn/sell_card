import type { ReactNode } from "react";

import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { OrderItemList, OrderTotals } from "@/components/order/order-items";
import { OrderProgress } from "@/components/order/order-progress";
import { PreorderNote } from "@/components/order/preorder-note";
import { OrderTimeline } from "@/components/order/order-timeline";
import { CopyButton } from "@/components/ui/copy-button";
import { PAYMENT_METHODS, SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { formatDate, formatDateTime, formatVnd } from "@/lib/format";
import type { OrderTrackingDto } from "@/models/dto/order.dto";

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
export function paymentHint(order: Pick<OrderTrackingDto, "paymentMethod" | "paymentStatus" | "status" | "totalVnd">): string | null {
  if (order.status === "cancelled" || order.status === "returned") return null;
  if (order.paymentMethod === "cod" && order.paymentStatus === "unpaid") {
    return `Thanh toán ${formatVnd(order.totalVnd)} cho shipper khi nhận hàng.`;
  }
  if (order.paymentMethod === "vietqr" && order.paymentStatus === "unpaid") {
    return "Shop chưa nhận được chuyển khoản. Đơn chỉ được xử lý sau khi nhận đủ tiền.";
  }
  return null;
}

export function OrderTracking({ order }: { order: OrderTrackingDto }) {
  const payment = PAYMENT_METHODS.find((method) => method.id === order.paymentMethod)?.label ?? order.paymentMethod;
  const hint = paymentHint(order);

  return (
    <article aria-labelledby="tracking-title" className="flex flex-col border-t border-rule">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-4 sm:px-6">
        <div>
          <h2 id="tracking-title" className="flex flex-wrap items-center gap-x-2 text-xl font-bold">
            Đơn <span className="font-mono">{order.code}</span>
          </h2>
          <p className="tabular font-mono text-xs text-mute">Đặt lúc {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <OrderProgress status={order.status} events={order.events} />
      </div>

      <div className="grid border-b border-rule md:grid-cols-2">
        <div className="border-rule max-md:border-b md:border-r">
          <Panel title="Giao hàng">
            <p className="text-sm">
              {SHIPPING_METHOD_LABELS[order.shippingMethod]}
              {order.trackingNumber ? (
                <>
                  {" · mã vận đơn "}
                  <span className="font-mono">{order.trackingNumber}</span>
                  <CopyButton value={order.trackingNumber} label="mã vận đơn" className="ml-1" />
                </>
              ) : (
                <span className="text-mute"> · chưa có mã vận đơn</span>
              )}
            </p>
            {order.preorderReleaseDate && (order.status === "pending" || order.status === "packing") && (
              <PreorderNote>Đơn có hàng đặt trước, shop giao từ {formatDate(order.preorderReleaseDate)}.</PreorderNote>
            )}
            {order.recipient && (
              <p className="text-sm text-mute">
                {order.recipient.fullName} · <span className="font-mono">{order.recipient.phoneMasked}</span> ·{" "}
                {order.recipient.province}
              </p>
            )}
          </Panel>
        </div>
        <Panel title="Thanh toán">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            {payment} <PaymentStatusBadge status={order.paymentStatus} />
          </p>
          {hint && <p className="text-sm">{hint}</p>}
        </Panel>
      </div>

      <section aria-labelledby="tracking-items">
        <h3 id="tracking-items" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
          Sản phẩm
        </h3>
        <OrderItemList items={order.items} linkTo="shop" />
        <OrderTotals {...order} />
      </section>

      <section aria-labelledby="tracking-history" className="border-t border-rule">
        <h3 id="tracking-history" className="border-b border-rule px-4 py-3 font-semibold sm:px-6">
          Lịch sử đơn
        </h3>
        <OrderTimeline events={order.events} />
      </section>
    </article>
  );
}
