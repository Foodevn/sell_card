import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { PAYMENT_METHOD_SHORT_LABELS, SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { formatDateTime, formatVnd } from "@/lib/format";
import { getCurrentProfile } from "@/lib/auth/session";
import type { OrderSummaryDto } from "@/models/dto/order.dto";
import { orderService } from "@/services/order.service";

export const metadata: Metadata = { title: "Đơn của tôi", robots: { index: false } };

// Đơn hàng của người đang đăng nhập (đơn đặt khi đã đăng nhập, gắn user_id). Chưa đăng nhập: tới trang đăng nhập
// rồi quay lại đây. Đọc cookie phiên: phần danh sách nằm trong <Suspense>, tiêu đề vẫn trong static shell.
export default function AccountOrdersPage() {
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">Tài khoản / Đơn hàng</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">Đơn của tôi</h1>
      </div>
      <Suspense fallback={<p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">Đang tải đơn hàng…</p>}>
        <MyOrders />
      </Suspense>
    </>
  );
}

async function MyOrders() {
  const user = await getCurrentProfile();
  if (!user) redirect(ROUTES.loginNext(ROUTES.accountOrders));

  const orders = await orderService.listOrdersByUser(user.id);

  if (orders.length === 0) {
    return (
      <div className="viewfinder flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <h2 className="text-xl font-bold">Bạn chưa có đơn nào.</h2>
        <p className="max-w-md text-mute">
          Đơn đặt khi đã đăng nhập sẽ hiện ở đây. Đơn đặt lúc chưa đăng nhập thì tra cứu bằng mã đơn và số điện thoại
          người nhận.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href={ROUTES.cards} className="btn-primary">
            Xem sản phẩm
          </Link>
          <Link href={ROUTES.orderLookup} className="btn-secondary">
            Tra cứu đơn hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <h2 className="sr-only">Danh sách đơn hàng</h2>
      <ul>
        {orders.map((order) => (
          <OrderRow key={order.code} order={order} />
        ))}
      </ul>
      <p className="px-4 py-4 text-sm text-mute sm:px-6">
        {orders.length} đơn, mới nhất ở trên. Không thấy đơn đặt lúc chưa đăng nhập?{" "}
        <Link href={ROUTES.orderLookup} className="font-medium text-ink underline underline-offset-2">
          Tra cứu bằng mã đơn
        </Link>
        .
      </p>
    </>
  );
}

function OrderRow({ order }: { order: OrderSummaryDto }) {
  return (
    <li className="grid gap-3 border-b border-rule px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold">{order.code}</span>
          <OrderStatusBadge status={order.status} />
        </p>
        <p className="tabular font-mono text-xs text-mute">Đặt lúc {formatDateTime(order.createdAt)}</p>
        <p className="truncate text-sm">
          <span translate="no">{order.firstItemName}</span>
          <span className="text-mute"> · {order.itemCount} sản phẩm</span>
        </p>
        <p className="text-sm text-mute">
          {SHIPPING_METHOD_LABELS[order.shippingMethod]} ·{" "}
          {order.trackingNumber ? (
            <>
              mã vận đơn <span className="font-mono text-ink">{order.trackingNumber}</span>
            </>
          ) : (
            "chưa có mã vận đơn"
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:flex-col sm:items-end">
        <span className="tabular text-lg font-bold">{formatVnd(order.totalVnd)}</span>
        <span className="flex items-center gap-2">
          <span className="font-mono text-xs">{PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod]}</span>
          <PaymentStatusBadge status={order.paymentStatus} />
        </span>
        <Link
          href={`${ROUTES.orderLookup}?code=${encodeURIComponent(order.code)}`}
          aria-label={`Theo dõi đơn ${order.code}`}
          className="inline-flex min-h-11 items-center font-mono text-sm underline underline-offset-2 hover:no-underline sm:min-h-6"
        >
          Theo dõi đơn
        </Link>
      </div>
    </li>
  );
}
