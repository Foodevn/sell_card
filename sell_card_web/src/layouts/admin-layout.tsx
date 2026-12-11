import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { AdminNav, AdminNavFallback } from "@/components/admin/admin-nav";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

// Khung trang quản trị (/admin): header tối để không nhầm với trang của khách, không có footer shop.
// Được dùng trong src/app/(admin)/layout.tsx.

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#main"
        className="sr-only z-50 bg-accent px-4 py-2 font-mono text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Bỏ qua đến nội dung
      </a>

      <header className="sticky top-0 z-30 bg-slab text-white print:hidden [&_:focus-visible]:outline-white">
        <div className="frame flex h-14 items-stretch border-x-[#333]">
          <Link
            href={ROUTES.adminOrders}
            aria-label={`Quản trị ${SITE.name}`}
            className="flex items-center gap-2.5 border-r border-[#333] px-3 hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-5"
          >
            <span aria-hidden="true" className="grid size-7 place-items-center border-[3px] border-accent font-pixel text-[10px] leading-none">
              CV
            </span>
            <span translate="no" className="hidden font-pixel text-base leading-none whitespace-nowrap sm:inline">
              {SITE.wordmark}
            </span>
            <span className="bg-accent px-1.5 py-0.5 font-mono text-xs leading-tight font-semibold text-ink">ADMIN</span>
          </Link>
          <nav aria-label="Quản trị" className="flex items-stretch">
            <Suspense fallback={<AdminNavFallback />}>
              <AdminNav />
            </Suspense>
          </nav>
          <Link
            href={ROUTES.home}
            className="ml-auto flex items-center border-l border-[#333] px-3 font-mono text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-5"
          >
            Về cửa hàng
          </Link>
        </div>
      </header>

      <p className="frame flex items-start gap-2 border-b border-rule px-4 py-2 text-sm print:hidden sm:px-6">
        <span aria-hidden="true" className="tick mt-1.5" />
        <span>
          Bản giao diện: chưa có đăng nhập nên ai cũng mở được trang quản trị, các thao tác chưa lưu vào database. Đơn hàng
          và người dùng là dữ liệu mẫu.
        </span>
      </p>

      <main id="main" tabIndex={-1} className="frame flex flex-1 flex-col focus:outline-none print:border-0">
        {children}
      </main>
    </div>
  );
}
