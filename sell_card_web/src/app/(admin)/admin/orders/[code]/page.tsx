import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { OrderActions } from "@/components/admin/order-actions";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { OrderItemList, OrderTotals } from "@/components/order/order-items";
import { PreorderNote } from "@/components/order/preorder-note";
import { OrderTimeline } from "@/components/order/order-timeline";
import { CopyButton } from "@/components/ui/copy-button";
import { PAYMENT_METHODS, SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { formatDate, formatDateTime, formatPhone, formatVnd } from "@/lib/format";
import { orderService } from "@/services/order.service";

// Chi tiết đơn cho shop: sản phẩm cần lấy, người nhận, thanh toán, vận chuyển, lịch sử và thao tác xử lý.

export async function generateMetadata({ params }: PageProps<"/admin/orders/[code]">) {
  const { code } = await params;
  return { title: `Đơn ${decodeURIComponent(code)} · Quản trị` };
}

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[code]">) {
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">Đang tải đơn hàng…</p>}>
      {params.then(({ code }) => (
        <OrderDetail code={decodeURIComponent(code)} />
      ))}
    </Suspense>
  );
}

function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section aria-label={title} className="border-b border-rule">
      <div className="flex items-baseline justify-between gap-3 border-b border-rule px-4 py-3 sm:px-6">
        <h2 className="font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <dl className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="border-b border-rule px-4 py-2.5 text-mute sm:px-6">{label}</dt>
          <dd className="border-b border-rule px-4 py-2.5 break-words sm:px-6">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function OrderDetail({ code }: { code: string }) {
  const order = await orderService.getOrder(code);
  if (!order) notFound();

  const payment = PAYMENT_METHODS.find((method) => method.id === order.paymentMethod)?.label ?? order.paymentMethod;
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const codAmount = order.paymentMethod === "cod" && order.paymentStatus === "unpaid" ? order.totalVnd : 0;

  return (
    <>
      <nav aria-label="Đường dẫn" className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>Quản trị</li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={ROUTES.adminOrders} className="hover:underline">
              Đơn hàng
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {order.code}
          </li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-5 sm:px-6">
        <div>
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">
            <span className="font-mono">{order.code}</span>
            <CopyButton value={order.code} label="mã đơn" />
          </h1>
          <p className="tabular mt-1 font-mono text-xs text-mute">Đặt lúc {formatDateTime(order.createdAt)}</p>
        </div>
        <p className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </p>
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="border-rule lg:border-r">
          <Section title={`Sản phẩm cần lấy (${quantity})`}>
            {order.preorderReleaseDate && (
              <div className="border-b border-rule px-4 py-3 sm:px-6">
                <PreorderNote>
                  Đơn có hàng đặt trước, phát hành {formatDate(order.preorderReleaseDate)}. Không giao trước ngày này.
                </PreorderNote>
              </div>
            )}
            <OrderItemList items={order.items} linkTo="admin" />
            <OrderTotals {...order} />
          </Section>

          <Section
            title="Người nhận"
            aside={
              order.userId ? (
                <Link href={ROUTES.adminUser(order.userId)} className="font-mono text-xs underline underline-offset-2">
                  Xem tài khoản
                </Link>
              ) : (
                <span className="font-mono text-xs text-mute">Khách vãng lai</span>
              )
            }
          >
            <Rows
              rows={[
                ["Họ tên", order.recipient.fullName],
                ["Số điện thoại", <span key="phone" className="tabular font-mono">{formatPhone(order.recipient.phone)}</span>],
                ["Email", order.recipient.email ?? <span key="email" className="text-mute">Không có</span>],
                ["Địa chỉ", `${order.recipient.address}, ${order.recipient.province}`],
                ["Ghi chú của khách", order.customerNote ?? <span key="note" className="text-mute">Không có</span>],
              ]}
            />
          </Section>

          <Section title="Thanh toán và vận chuyển">
            <Rows
              rows={[
                ["Thanh toán", payment],
                ["Thu hộ (COD)", codAmount > 0 ? <span key="cod" className="tabular font-mono font-semibold">{formatVnd(codAmount)}</span> : "Không"],
                ["Vận chuyển", SHIPPING_METHOD_LABELS[order.shippingMethod]],
                [
                  "Mã vận đơn",
                  order.trackingNumber ? (
                    <span key="tracking" className="font-mono">
                      {order.trackingNumber}
                      <CopyButton value={order.trackingNumber} label="mã vận đơn" className="ml-1" />
                    </span>
                  ) : (
                    <span key="tracking" className="text-mute">Chưa có</span>
                  ),
                ],
                ["Bảo hiểm", order.insuranceVnd > 0 ? `Có (${formatVnd(order.insuranceVnd)})` : "Không"],
              ]}
            />
          </Section>

          <Section title="Lịch sử đơn">
            <OrderTimeline events={order.events} />
          </Section>
        </div>

        <OrderActions order={order} />
      </div>
    </>
  );
}
