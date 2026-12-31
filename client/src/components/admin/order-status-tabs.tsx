import { Link } from "react-router";

import { ORDER_PARAMS, ORDER_STATUSES, type OrderStatus } from "@shared/constants/orders";
import { ROUTES } from "@shared/constants/routes";
import { cx } from "@shared/lib/format";
import type { OrderStatsDto } from "@shared/models/dto/order.dto";
import { useAdminMessages } from "@/i18n/messages";

// Tab theo trạng thái đơn, kèm số đơn. "Chờ xác nhận" và "Đang đóng gói" là việc shop cần làm ngay.
export function OrderStatusTabs({ stats, status }: { stats: OrderStatsDto; status?: OrderStatus }) {
  const t = useAdminMessages();
  const tabs: Array<{ label: string; count: number; status?: OrderStatus }> = [
    { label: t.admin.all, count: stats.total },
    ...ORDER_STATUSES.map((value) => ({ label: t.orderStatuses[value], count: stats.byStatus[value], status: value })),
  ];

  return (
    <nav aria-label={t.admin.filterByStatus} className="overflow-hidden border-b border-rule">
      <ul className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
        {tabs.map((tab) => {
          const href = tab.status ? `${ROUTES.adminOrders}?${ORDER_PARAMS.status}=${tab.status}` : ROUTES.adminOrders;
          const active = tab.status === status;
          const needsAction = (tab.status === "pending" || tab.status === "packing") && tab.count > 0;
          return (
            <li key={tab.label} className="border-r border-b border-rule">
              <Link
                to={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-full flex-col gap-1 px-4 py-3 hover:bg-cell focus-visible:-outline-offset-2 sm:px-5",
                  active && "bg-cell shadow-[inset_0_-3px_0_var(--color-accent)]",
                )}
              >
                <span className="flex items-center gap-1.5 text-sm text-mute">
                  {needsAction && <span aria-hidden="true" className="tick" />}
                  {tab.label}
                  {needsAction && <span className="sr-only"> {t.admin.orders.needsAction}</span>}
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
