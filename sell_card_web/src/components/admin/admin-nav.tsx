"use client";

import Link from "next/link";

import { useAdminMessages } from "#i18n";
import { ROUTES } from "@/constants/routes";
import { usePublicPathname } from "@/hooks/use-public-pathname";
import { cx } from "@/lib/format";

const linkClass =
  "flex h-full items-center px-3 text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-4";

/** Menu quản trị. Thêm mục mới (Báo cáo theo docs/spec.md) vào `items` khi có trang. */
function NavLinks({ pathname }: { pathname: string | null }) {
  const { admin } = useAdminMessages();
  const items = [
    { href: ROUTES.adminOrders, label: admin.orders.title },
    { href: ROUTES.adminProducts, label: admin.products.title },
    { href: ROUTES.adminUsers, label: admin.users.title },
  ];

  return (
    <>
      {items.map((item) => {
        const active = pathname !== null && (pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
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

/** Đánh dấu mục đang xem. Bọc trong <Suspense fallback={<AdminNavFallback />}>. */
export function AdminNav() {
  return <NavLinks pathname={usePublicPathname()} />;
}

export function AdminNavFallback() {
  return <NavLinks pathname={null} />;
}
