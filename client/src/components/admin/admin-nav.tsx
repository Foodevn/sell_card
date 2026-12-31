import { Link, useLocation } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { cx } from "@shared/lib/format";
import { useAdminMessages } from "@/i18n/messages";

const linkClass =
  "flex h-full items-center px-3 text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-4";

/** Thêm mục mới (Báo cáo theo docs/spec.md) vào `items` khi có trang. */
function NavLinks({ pathname }: { pathname: string }) {
  const { admin } = useAdminMessages();
  const items = [
    { href: ROUTES.adminOrders, label: admin.orders.title },
    { href: ROUTES.adminProducts, label: admin.products.title },
    { href: ROUTES.adminUsers, label: admin.users.title },
  ];

  return (
    <>
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            to={item.href}
            aria-current={active ? "page" : undefined}
            className={cx(linkClass, active && "font-semibold shadow-[inset_0_-3px_0_var(--color-accent)]")}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

/** Menu quản trị, đánh dấu mục đang xem. */
export function AdminNav() {
  return <NavLinks pathname={useLocation().pathname} />;
}
