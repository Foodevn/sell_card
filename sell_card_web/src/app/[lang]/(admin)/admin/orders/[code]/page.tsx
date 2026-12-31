import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { useAdminMessages } from "#i18n";
import { OrderActions } from "@/components/admin/order-actions";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { OrderItemList, OrderTotals } from "@/components/order/order-items";
import { PreorderNote } from "@/components/order/preorder-note";
import { OrderTimeline } from "@/components/order/order-timeline";
import { CopyButton } from "@/components/ui/copy-button";
import { SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { getAdminMessages } from "@/i18n/server";
import { formatPhone } from "@/lib/format";
import { orderService } from "@/services/order.service";

// Chi tiết đơn cho shop: sản phẩm cần lấy, người nhận, thanh toán, vận chuyển, lịch sử và thao tác xử lý.

export async function generateMetadata({ params }: PageProps<"/[lang]/admin/orders/[code]">) {
  const [{ admin }, { code }] = await Promise.all([getAdminMessages(), params]);
  return { title: admin.title(admin.order.title(decodeURIComponent(code))) };
}

export default function AdminOrderPage({ params }: PageProps<"/[lang]/admin/orders/[code]">) {
  const t = useAdminMessages();
  return (
    <Suspense fallback={<p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">{t.common.loadingOrder}</p>}>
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
  const [t, order] = await Promise.all([getAdminMessages(), orderService.getOrder(code)]);
  if (!order) notFound();

  const text = t.admin.order;
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const codAmount = order.paymentMethod === "cod" && order.paymentStatus === "unpaid" ? order.totalVnd : 0;

  return (
    <>
      <nav aria-label={t.common.breadcrumb} className="border-b border-rule px-4 py-3 font-mono text-xs text-mute sm:px-6">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>{t.admin.admin}</li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={ROUTES.adminOrders} className="hover:underline">
              {t.admin.orders.title}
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
            <CopyButton value={order.code} label={t.copy.orderCode} />
          </h1>
          <p className="tabular mt-1 font-mono text-xs text-mute">{t.order.placedAt(t.format.dateTime(order.createdAt))}</p>
        </div>
        <p className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </p>
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="border-rule lg:border-r">
          <Section title={text.toPick(quantity)}>
            {order.preorderReleaseDate && (
              <div className="border-b border-rule px-4 py-3 sm:px-6">
                <PreorderNote>{text.preorderNote(t.format.date(order.preorderReleaseDate))}</PreorderNote>
              </div>
            )}
            <OrderItemList items={order.items} linkTo="admin" />
            <OrderTotals {...order} />
          </Section>

          <Section
            title={text.recipient}
            aside={
              order.userId ? (
                <Link href={ROUTES.adminUser(order.userId)} className="font-mono text-xs underline underline-offset-2">
                  {text.viewAccount}
                </Link>
              ) : (
                <span className="font-mono text-xs text-mute">{text.guest}</span>
              )
            }
          >
            <Rows
              rows={[
                [t.common.fullName, order.recipient.fullName],
                [t.common.phone, <span key="phone" className="tabular font-mono">{formatPhone(order.recipient.phone)}</span>],
                ["Email", order.recipient.email ?? <span key="email" className="text-mute">{t.admin.none}</span>],
                [text.address, `${order.recipient.address}, ${order.recipient.province}`],
                [text.customerNote, order.customerNote ?? <span key="note" className="text-mute">{t.admin.none}</span>],
              ]}
            />
          </Section>

          <Section title={text.paymentAndShipping}>
            <Rows
              rows={[
                [text.payment, t.paymentMethods[order.paymentMethod]],
                [text.cod, codAmount > 0 ? <span key="cod" className="tabular font-mono font-semibold">{t.format.vnd(codAmount)}</span> : t.admin.no],
                [text.shipping, SHIPPING_METHOD_LABELS[order.shippingMethod]],
                [
                  text.tracking,
                  order.trackingNumber ? (
                    <span key="tracking" className="font-mono">
                      {order.trackingNumber}
                      <CopyButton value={order.trackingNumber} label={t.copy.trackingNumber} className="ml-1" />
                    </span>
                  ) : (
                    <span key="tracking" className="text-mute">{text.noTracking}</span>
                  ),
                ],
                [text.insurance, order.insuranceVnd > 0 ? text.insured(t.format.vnd(order.insuranceVnd)) : t.admin.no],
              ]}
            />
          </Section>

          <Section title={t.order.history}>
            <OrderTimeline events={order.events} />
          </Section>
        </div>

        <OrderActions order={order} />
      </div>
    </>
  );
}
