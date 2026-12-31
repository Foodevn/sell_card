import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { AdminNav, AdminNavFallback } from "@/components/admin/admin-nav";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { USER_ROLE_LABELS } from "@/constants/users";
import { requireStaff, type SessionProfile } from "@/lib/auth/session";
import { cx } from "@/lib/format";

// Khung trang quản trị (/admin): header tối để không nhầm với trang của khách, không có footer shop.
// Được dùng trong src/app/(admin)/layout.tsx.
//
// Chặn bằng requireStaff(): chưa đăng nhập bằng tài khoản nhân viên -> /admin/login (xong quay lại /admin).
// Đọc cookie phiên là dữ liệu theo request, nên phần kiểm tra nằm trong <Suspense> (Cache Components):
// static shell chỉ có khung trống + "Đang kiểm tra quyền truy cập…", nội dung trang chỉ hiện khi đúng là nhân viên.
// Layout không render lại khi chuyển trang trong /admin và không chặn được việc trang con chạy (xem
// node_modules/next/dist/docs/app/guides/authentication.md, "Layouts and auth checks"), nên dữ liệu quản trị
// vẫn phải tự kiểm tra quyền ở service / Route Handler (requireStaff, assertStaff).

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <AdminFrame staff={null}>
          <p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">Đang kiểm tra quyền truy cập…</p>
        </AdminFrame>
      }
    >
      <StaffOnly>{children}</StaffOnly>
    </Suspense>
  );
}

async function StaffOnly({ children }: { children: ReactNode }) {
  const staff = await requireStaff();
  return <AdminFrame staff={staff}>{children}</AdminFrame>;
}

/** Khung cho trang đăng nhập quản trị: cùng header tối nhưng chưa có menu. */
export function AdminLoginLayout({ children }: { children: ReactNode }) {
  return (
    <AdminFrame staff={null} showNav={false}>
      {children}
    </AdminFrame>
  );
}

function AdminFrame({
  staff,
  showNav = true,
  children,
}: {
  staff: SessionProfile | null;
  showNav?: boolean;
  children: ReactNode;
}) {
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
            className="flex flex-none items-center gap-2.5 border-r border-[#333] px-3 hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-5"
          >
            <span aria-hidden="true" className="grid size-7 place-items-center border-[3px] border-accent font-pixel text-[10px] leading-none">
              CV
            </span>
            <span translate="no" className="hidden font-pixel text-base leading-none whitespace-nowrap sm:inline">
              {SITE.wordmark}
            </span>
            <span className="bg-accent px-1.5 py-0.5 font-mono text-xs leading-tight font-semibold text-ink">ADMIN</span>
          </Link>
          {showNav && (
            <nav aria-label="Quản trị" className="flex min-w-0 items-stretch overflow-x-auto overflow-y-hidden">
              <Suspense fallback={<AdminNavFallback />}>
                <AdminNav />
              </Suspense>
            </nav>
          )}
          <div className="ml-auto flex flex-none items-stretch">
            {/* Màn hình nhỏ chỉ đủ chỗ cho một nút: đã đăng nhập thì ưu tiên "Đăng xuất". */}
            <Link
              href={ROUTES.home}
              className={cx(
                "items-center border-l border-[#333] px-3 font-mono text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-5",
                staff ? "hidden md:flex" : "flex",
              )}
            >
              Về cửa hàng
            </Link>
            {staff && <StaffSignOut staff={staff} />}
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="frame flex flex-1 flex-col focus:outline-none print:border-0">
        {children}
      </main>
    </div>
  );
}

/** Ai đang đăng nhập (màn hình rộng) + nút đăng xuất phiên quản trị. */
function StaffSignOut({ staff }: { staff: SessionProfile }) {
  return (
    <form action={ROUTES.adminSignOut} method="post" className="flex items-stretch border-l border-[#333]">
      <span className="hidden max-w-[14rem] items-center gap-1.5 truncate pl-5 font-mono text-xs text-[#bdbdbd] xl:flex">
        <span className="truncate">{staff.fullName ?? staff.email ?? "Nhân viên"}</span>
        <span aria-hidden="true">·</span>
        <span className="flex-none">{USER_ROLE_LABELS[staff.role]}</span>
      </span>
      <button
        type="submit"
        className="flex items-center px-3 font-mono text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-5"
      >
        Đăng xuất
      </button>
    </form>
  );
}
