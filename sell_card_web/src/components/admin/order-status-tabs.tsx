import Link from "next/link";

import { ORDER_STATUS_LABELS, ORDER_STATUSES, ORDER_PARAMS, type OrderStatus } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { cx } from "@/lib/format";
import type { OrderStatsDto } from "@/models/dto/order.dto";

// Tab theo trạng thái đơn, kèm số đơn. "Chờ xác nhận" và "Đang đóng gói" là việc shop cần làm ngay.
export function OrderStatusTabs({ stats, status }: { stats: OrderStatsDto; status?: OrderStatus }) {
  const tabs: Array<{ label: string; count: number; status?: OrderStatus }> = [
    { label: "Tất cả", count: stats.total },
    ...ORDER_STATUSES.map((value) => ({ label: ORDER_STATUS_LABELS[value], count: stats.byStatus[value], status: value })),
  ];

  return (
    <nav aria-label="Lọc theo trạng thái" className="overflow-hidden border-b border-rule">
      <ul className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
        {tabs.map((tab) => {
          const href = tab.status ? `${ROUTES.adminOrders}?${ORDER_PARAMS.status}=${tab.status}` : ROUTES.adminOrders;
          const active = tab.status === status;
          const needsAction = (tab.status === "pending" || tab.status === "packing") && tab.count > 0;
          return (
            <li key={tab.label} className="border-r border-b border-rule">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-full flex-col gap-1 px-4 py-3 hover:bg-cell focus-visible:-outline-offset-2 sm:px-5",
                  active && "bg-cell shadow-[inset_0_-3px_0_var(--color-accent)]",
                )}
              >
                <span className="flex items-center gap-1.5 text-sm text-mute">
                  {needsAction && <span aria-hidden="true" className="tick" />}
                  {tab.label}
                  {needsAction && <span className="sr-only"> (cần xử lý)</span>}
                </span>
                <span className="tabular font-mono text-2xl leading-none font-bold">{tab.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
