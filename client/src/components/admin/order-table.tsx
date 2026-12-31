import { Link } from "react-router";

import { PAYMENT_METHOD_SHORT_LABELS, SHIPPING_METHOD_LABELS } from "@shared/constants/checkout";
import { ROUTES } from "@shared/constants/routes";
import { formatPhone } from "@shared/lib/format";
import type { OrderSummaryDto } from "@shared/models/dto/order.dto";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order/order-badges";
import { useAdminMessages } from "@/i18n/messages";

// Bảng đơn hàng (trang đơn hàng và trang chi tiết người dùng). Điện thoại cuộn ngang trong khung.

const th = "px-4 py-3 text-left font-normal whitespace-nowrap sm:first:pl-6 sm:last:pr-6";
const td = "px-4 py-3 align-middle sm:first:pl-6 sm:last:pr-6";

export function OrderTable({ orders, showCustomer = true }: { orders: OrderSummaryDto[]; showCustomer?: boolean }) {
  const t = useAdminMessages();
  const text = t.admin.orders;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[60rem] border-collapse text-sm">
        <caption className="sr-only">{text.list}</caption>
        <thead>
          <tr className="border-b border-rule font-mono text-xs text-mute">
            <th scope="col" className={th}>
              {text.code}
            </th>
            <th scope="col" className={th}>
              {text.placed}
            </th>
            {showCustomer && (
              <th scope="col" className={th}>
                {text.recipient}
              </th>
            )}
            <th scope="col" className={th}>
              {text.products}
            </th>
            <th scope="col" className={`${th} text-right`}>
              {text.total}
            </th>
            <th scope="col" className={th}>
              {text.payment}
            </th>
            <th scope="col" className={th}>
              {text.shipping}
            </th>
            <th scope="col" className={th}>
              {t.admin.status}
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.code} className="border-b border-rule hover:bg-cell">
              <td className={td}>
                <Link to={ROUTES.adminOrder(order.code)} className="font-mono font-semibold underline-offset-2 hover:underline">
                  {order.code}
                </Link>
              </td>
              <td className={`${td} tabular font-mono text-xs whitespace-nowrap`}>{t.format.dateTime(order.createdAt)}</td>
              {showCustomer && (
                <td className={td}>
                  <span className="block font-medium">{order.customerName}</span>
                  <span className="tabular block font-mono text-xs text-mute">
                    {formatPhone(order.customerPhone)}
                    {!order.userId && ` · ${text.guest}`}
                  </span>
                </td>
              )}
              <td className={td}>
                <span className="block max-w-[14rem] truncate" translate="no">
                  {order.firstItemName}
                </span>
                <span className="block font-mono text-xs text-mute">{t.common.itemCount(order.itemCount)}</span>
                {order.preorderReleaseDate && (
                  <span className="mt-1 block font-mono text-xs font-semibold">
                    {t.common.preorderOn(t.format.date(order.preorderReleaseDate))}
                  </span>
                )}
              </td>
              <td className={`${td} tabular text-right font-mono font-semibold whitespace-nowrap`}>{t.format.vnd(order.totalVnd)}</td>
              <td className={td}>
                <span className="flex flex-col items-start gap-1">
                  <span className="font-mono text-xs">{PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod]}</span>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </span>
              </td>
              <td className={td}>
                <span className="block">{SHIPPING_METHOD_LABELS[order.shippingMethod]}</span>
                <span className="block font-mono text-xs text-mute">{order.trackingNumber ?? text.noTracking}</span>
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
