import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { PAYMENT_METHOD_SHORT_LABELS, SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";
import { getCurrentProfile } from "@/lib/auth/session";
import type { OrderSummaryDto } from "@/models/dto/order.dto";
import { orderService } from "@/services/order.service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return { title: t.common.myOrders, robots: { index: false } };
}

// Đơn hàng của người đang đăng nhập (đơn đặt khi đã đăng nhập, gắn user_id). Chưa đăng nhập: tới trang đăng nhập
// rồi quay lại đây. Đọc cookie phiên: phần danh sách nằm trong <Suspense>, tiêu đề vẫn trong static shell.
export default function AccountOrdersPage() {
  const t = useMessages();
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">{t.order.mineBreadcrumb}</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{t.common.myOrders}</h1>
      </div>
      <Suspense fallback={<p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">{t.common.loadingOrder}</p>}>
        <MyOrders />
      </Suspense>
    </>
  );
}

async function MyOrders() {
  const user = await getCurrentProfile();
  if (!user) redirect(ROUTES.loginNext(ROUTES.accountOrders));

  const [t, orders] = await Promise.all([getMessages(), orderService.listOrdersByUser(user.id)]);

  if (orders.length === 0) {
    return (
      <div className="viewfinder flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <h2 className="text-xl font-bold">{t.order.none}</h2>
        <p className="max-w-md text-mute">{t.order.noneHint}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href={ROUTES.cards} className="btn-primary">
            {t.common.viewProducts}
          </Link>
          <Link href={ROUTES.orderLookup} className="btn-secondary">
            {t.common.trackOrder}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <h2 className="sr-only">{t.order.list}</h2>
      <ul>
        {orders.map((order) => (
          <OrderRow key={order.code} order={order} />
        ))}
      </ul>
      <p className="px-4 py-4 text-sm text-mute sm:px-6">
        {t.order.listNote(orders.length)}{" "}
        <Link href={ROUTES.orderLookup} className="font-medium text-ink underline underline-offset-2">
          {t.order.lookupByCode}
        </Link>
        .
      </p>
    </>
  );
}

function OrderRow({ order }: { order: OrderSummaryDto }) {
  const t = useMessages();
  return (
    <li className="grid gap-3 border-b border-rule px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold">{order.code}</span>
          <OrderStatusBadge status={order.status} />
        </p>
        <p className="tabular font-mono text-xs text-mute">{t.order.placedAt(t.format.dateTime(order.createdAt))}</p>
        <p className="truncate text-sm">
          <span translate="no">{order.firstItemName}</span>
          <span className="text-mute"> · {t.common.itemCount(order.itemCount)}</span>
        </p>
        <p className="text-sm text-mute">
          {SHIPPING_METHOD_LABELS[order.shippingMethod]} ·{" "}
          {order.trackingNumber ? (
            <>
              {t.order.trackingNumber} <span className="font-mono text-ink">{order.trackingNumber}</span>
            </>
          ) : (
            t.order.noTrackingNumber
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:flex-col sm:items-end">
        <span className="tabular text-lg font-bold">{t.format.vnd(order.totalVnd)}</span>
        <span className="flex items-center gap-2">
          <span className="font-mono text-xs">{PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod]}</span>
          <PaymentStatusBadge status={order.paymentStatus} />
        </span>
        <Link
          href={`${ROUTES.orderLookup}?code=${encodeURIComponent(order.code)}`}
          aria-label={t.order.followOrder(order.code)}
          className="inline-flex min-h-11 items-center font-mono text-sm underline underline-offset-2 hover:no-underline sm:min-h-6"
        >
          {t.order.follow}
        </Link>
      </div>
    </li>
  );
}
