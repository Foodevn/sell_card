import { Link } from "react-router";

import { PRODUCT_PARAMS, PRODUCT_STATES, type ProductState } from "@shared/constants/admin-products";
import { ROUTES } from "@shared/constants/routes";
import { cx } from "@shared/lib/format";
import type { ProductStatsDto } from "@shared/models/dto/product.dto";
import { useAdminMessages } from "@/i18n/messages";

// Lọc nhanh kèm số sản phẩm. "Hết hàng" / "sắp hết" là việc cần nhập thêm.
export function ProductStateTabs({ stats, state }: { stats: ProductStatsDto; state?: ProductState }) {
  const { admin } = useAdminMessages();
  const tabs: Array<{ label: string; count: number; state?: ProductState }> = [
    { label: admin.all, count: stats.total },
    ...PRODUCT_STATES.map((value) => ({ label: admin.products.states[value], count: stats.byState[value], state: value })),
  ];

  return (
    <nav aria-label={admin.filterByStatus} className="overflow-hidden border-b border-rule">
      <ul className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {tabs.map((tab) => (
          <li key={tab.label} className="border-r border-b border-rule">
            <Link
              to={tab.state ? `${ROUTES.adminProducts}?${PRODUCT_PARAMS.state}=${tab.state}` : ROUTES.adminProducts}
              aria-current={tab.state === state ? "page" : undefined}
              className={cx(
                "flex h-full flex-col justify-between gap-1 px-4 py-3 hover:bg-cell focus-visible:-outline-offset-2 sm:px-6",
                tab.state === state && "bg-cell shadow-[inset_0_-3px_0_var(--color-accent)]",
              )}
            >
              <span className="text-sm text-mute">{tab.label}</span>
              <span className="tabular font-mono text-2xl leading-none font-bold">{tab.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
