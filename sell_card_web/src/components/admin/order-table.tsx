import Link from "next/link";

import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { PAYMENT_METHOD_SHORT_LABELS, SHIPPING_METHOD_LABELS } from "@/constants/checkout";
import { ROUTES } from "@/constants/routes";
import { formatDate, formatDateTime, formatPhone, formatVnd } from "@/lib/format";
import type { OrderSummaryDto } from "@/models/dto/order.dto";

// Bảng đơn hàng (trang đơn hàng và trang chi tiết người dùng). Điện thoại cuộn ngang trong khung.

const th = "px-4 py-3 text-left font-normal whitespace-nowrap sm:first:pl-6 sm:last:pr-6";
const td = "px-4 py-3 align-middle sm:first:pl-6 sm:last:pr-6";

export function OrderTable({ orders, showCustomer = true }: { orders: OrderSummaryDto[]; showCustomer?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[60rem] border-collapse text-sm">
        <caption className="sr-only">Danh sách đơn hàng</caption>
        <thead>
          <tr className="border-b border-rule font-mono text-xs text-mute">
            <th scope="col" className={th}>
              Mã đơn
            </th>
            <th scope="col" className={th}>
              Đặt lúc
            </th>
            {showCustomer && (
              <th scope="col" className={th}>
                Người nhận
              </th>
            )}
            <th scope="col" className={th}>
              Sản phẩm
            </th>
            <th scope="col" className={`${th} text-right`}>
              Tổng tiền
            </th>
            <th scope="col" className={th}>
              Thanh toán
            </th>
            <th scope="col" className={th}>
              Vận chuyển
            </th>
            <th scope="col" className={th}>
              Trạng thái
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.code} className="border-b border-rule hover:bg-cell">
              <td className={td}>
                <Link href={ROUTES.adminOrder(order.code)} className="font-mono font-semibold underline-offset-2 hover:underline">
                  {order.code}
                </Link>
              </td>
              <td className={`${td} tabular font-mono text-xs whitespace-nowrap`}>{formatDateTime(order.createdAt)}</td>
              {showCustomer && (
                <td className={td}>
                  <span className="block font-medium">{order.customerName}</span>
                  <span className="tabular block font-mono text-xs text-mute">
                    {formatPhone(order.customerPhone)}
                    {!order.userId && " · khách vãng lai"}
                  </span>
                </td>
              )}
              <td className={td}>
                <span className="block max-w-[14rem] truncate" translate="no">
                  {order.firstItemName}
                </span>
                <span className="block font-mono text-xs text-mute">{order.itemCount} sản phẩm</span>
                {order.preorderReleaseDate && (
                  <span className="mt-1 block font-mono text-xs font-semibold">Đặt trước · {formatDate(order.preorderReleaseDate)}</span>
                )}
              </td>
              <td className={`${td} tabular text-right font-mono font-semibold whitespace-nowrap`}>{formatVnd(order.totalVnd)}</td>
              <td className={td}>
                <span className="flex flex-col items-start gap-1">
                  <span className="font-mono text-xs">{PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod]}</span>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </span>
              </td>
              <td className={td}>
                <span className="block">{SHIPPING_METHOD_LABELS[order.shippingMethod]}</span>
                <span className="block font-mono text-xs text-mute">{order.trackingNumber ?? "Chưa có mã vận đơn"}</span>
              </td>
              <td className={td}>
                <OrderStatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
