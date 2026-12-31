import type { ReactNode } from "react";
import { Link, Outlet, useLoaderData } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { SITE } from "@shared/constants/site";
import type { AdminMessages } from "@shared/i18n/types";
import { isStaffRole, type SessionUser } from "@shared/models/session.model";
import { AdminNav } from "@/components/admin/admin-nav";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { useSession } from "@/hooks/use-session";
import { AdminMessagesProvider, loadAdminMessages, useAdminMessages } from "@/i18n/messages";
import { signOut } from "@/lib/sign-out";
import { StandaloneNotFound } from "@/pages/errors";

// Khung trang quản trị (/admin): header tối để không nhầm với trang của khách, không có footer shop.
// Câu chữ quản trị chỉ tải xuống trình duyệt ở đây.
//
// Chưa đăng nhập: API của trang con trả 401, tới trang đăng nhập rồi quay lại. Đã đăng nhập mà không phải nhân viên:
// hiện trang 404 trống, không cho biết ở đây có trang gì. Dữ liệu quản trị luôn được server kiểm tra quyền ở từng API.

export const loader = () => loadAdminMessages();

/** Câu chữ không đổi khi chuyển trang. */
export const shouldRevalidate = () => false;

export function Component() {
  const messages = useLoaderData() as AdminMessages;
  const { user } = useSession();
  if (!user || !isStaffRole(user.role)) return <StandaloneNotFound />;
  return (
    <AdminMessagesProvider messages={messages}>
      <AdminFrame staff={user}>
        <Outlet />
      </AdminFrame>
    </AdminMessagesProvider>
  );
}

function AdminFrame({ staff, children }: { staff: SessionUser; children: ReactNode }) {
  const t = useAdminMessages();
  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#main"
        className="sr-only z-50 bg-accent px-4 py-2 font-mono text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.common.skipToContent}
      </a>

      <header className="sticky top-0 z-30 bg-slab text-white print:hidden [&_:focus-visible]:outline-white">
        <div className="frame flex h-14 items-stretch border-x-[#333]">
          <Link
            to={ROUTES.adminOrders}
            aria-label={t.admin.logo}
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
          <nav aria-label={t.admin.admin} className="flex min-w-0 items-stretch overflow-x-auto overflow-y-hidden">
            <AdminNav />
          </nav>
          <LanguageSwitch className="ml-auto hidden border-l border-[#333] sm:flex" />
          <Link
            to={ROUTES.home}
            className="flex flex-none items-center border-l border-[#333] px-3 font-mono text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 max-sm:ml-auto sm:px-5"
          >
            {t.admin.backToShop}
          </Link>
          <StaffSignOut staff={staff} />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="frame flex flex-1 flex-col focus:outline-none print:border-0">
        {children}
      </main>
    </div>
  );
}

/** Ai đang đăng nhập + nút đăng xuất. Màn hình nhỏ thì ẩn (header chật); đăng xuất từ menu tài khoản của shop. */
function StaffSignOut({ staff }: { staff: SessionUser }) {
  const t = useAdminMessages();
  const { roles } = t.admin.users;
  return (
    <div className="hidden items-stretch border-l border-[#333] md:flex">
      <span className="hidden max-w-[14rem] items-center gap-1.5 truncate pl-5 font-mono text-xs text-[#bdbdbd] xl:flex">
        <span className="truncate">{staff.fullName ?? staff.email ?? roles.staff}</span>
        <span aria-hidden="true">·</span>
        <span className="flex-none">{roles[staff.role]}</span>
      </span>
      <button
        type="button"
        onClick={signOut}
        className="flex items-center px-3 font-mono text-sm whitespace-nowrap hover:bg-white/10 focus-visible:-outline-offset-2 sm:px-5"
      >
        {t.common.signOut}
      </button>
    </div>
  );
}
