import { Link, useLocation, useSearchParams } from "react-router";

import { CATALOG_PARAMS } from "@shared/constants/catalog";
import { PRODUCT_TYPES, type ProductType } from "@shared/constants/products";
import { ROUTES } from "@shared/constants/routes";
import { cx } from "@shared/lib/format";
import { useMessages } from "@/i18n/messages";

const linkClass = "flex h-full items-center px-3 text-sm hover:bg-cell focus-visible:-outline-offset-2 xl:px-4";

function NavLinks({ active }: { active: ProductType | null }) {
  const t = useMessages();
  return (
    <>
      {PRODUCT_TYPES.map((type) => (
        <Link
          key={type}
          to={`${ROUTES.cards}?${CATALOG_PARAMS.type}=${type}`}
          title={t.productTypes[type]}
          aria-current={active === type ? "page" : undefined}
          className={cx(linkClass, active === type && "font-semibold shadow-[inset_0_-3px_0_var(--color-accent)]")}
        >
          {t.productTypesShort[type]}
        </Link>
      ))}
    </>
  );
}

/** Menu danh mục; đánh dấu mục đang xem. */
export function MainNav() {
  const pathname = useLocation().pathname;
  const [searchParams] = useSearchParams();
  const types = searchParams.getAll(CATALOG_PARAMS.type);
  const active =
    pathname === ROUTES.cards && types.length === 1 && (PRODUCT_TYPES as readonly string[]).includes(types[0])
      ? (types[0] as ProductType)
      : null;
  return <NavLinks active={active} />;
}
