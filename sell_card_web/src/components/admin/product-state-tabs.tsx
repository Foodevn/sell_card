import Link from "next/link";

import { PRODUCT_PARAMS, PRODUCT_STATE_LABELS, PRODUCT_STATES, type ProductState } from "@/constants/admin-products";
import { ROUTES } from "@/constants/routes";
import { cx } from "@/lib/format";
import type { ProductStatsDto } from "@/models/dto/product.dto";

// Lọc nhanh kèm số sản phẩm. "Hết hàng" / "sắp hết" là việc cần nhập thêm.
export function ProductStateTabs({ stats, state }: { stats: ProductStatsDto; state?: ProductState }) {
  const tabs: Array<{ label: string; count: number; state?: ProductState }> = [
    { label: "Tất cả", count: stats.total },
    ...PRODUCT_STATES.map((value) => ({ label: PRODUCT_STATE_LABELS[value], count: stats.byState[value], state: value })),
  ];

  return (
    <nav aria-label="Lọc theo trạng thái" className="overflow-hidden border-b border-rule">
      <ul className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {tabs.map((tab) => (
          <li key={tab.label} className="border-r border-b border-rule">
            <Link
              href={tab.state ? `${ROUTES.adminProducts}?${PRODUCT_PARAMS.state}=${tab.state}` : ROUTES.adminProducts}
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
