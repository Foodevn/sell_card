"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { cx } from "@/lib/format";

// Menu quản trị. Thêm mục mới (Báo cáo theo docs/spec.md) vào ITEMS khi có trang.
const ITEMS = [
  { href: ROUTES.adminOrders, label: "Đơn hàng" },
  { href: ROUTES.adminProducts, label: "Sản phẩm" },
  { href: ROUTES.adminUsers, label: "Người dùng" },
];

const linkClass =
  "flex h-full items-center px-3 text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-4";

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <>
      {ITEMS.map((item) => {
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
  return <NavLinks pathname={usePathname()} />;
}

export function AdminNavFallback() {
  return <NavLinks pathname={null} />;
}
