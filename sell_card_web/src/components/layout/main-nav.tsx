"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { CATALOG_PARAMS } from "@/constants/catalog";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPES, type ProductType } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { cx } from "@/lib/format";

const SHORT_LABELS: Record<ProductType, string> = {
  single: "Thẻ lẻ",
  sealed: "Hàng seal",
  graded: "Thẻ grade",
  accessory: "Phụ kiện",
};

const linkClass = "flex h-full items-center px-3 text-sm hover:bg-cell focus-visible:-outline-offset-2 xl:px-4";

function NavLinks({ active }: { active: ProductType | null }) {
  return (
    <>
      {PRODUCT_TYPES.map((type) => (
        <Link
          key={type}
          href={`${ROUTES.cards}?${CATALOG_PARAMS.type}=${type}`}
          title={PRODUCT_TYPE_LABELS[type]}
          aria-current={active === type ? "page" : undefined}
          className={cx(linkClass, active === type && "font-semibold shadow-[inset_0_-3px_0_var(--color-accent)]")}
        >
          {SHORT_LABELS[type]}
        </Link>
      ))}
    </>
  );
}

/** Menu danh mục; đánh dấu mục đang xem. Bọc trong <Suspense fallback={<MainNavFallback />}>. */
export function MainNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const types = searchParams.getAll(CATALOG_PARAMS.type);
  const active =
    pathname === ROUTES.cards && types.length === 1 && (PRODUCT_TYPES as readonly string[]).includes(types[0])
      ? (types[0] as ProductType)
      : null;
  return <NavLinks active={active} />;
}

export function MainNavFallback() {
  return <NavLinks active={null} />;
}
