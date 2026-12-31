import Link from "next/link";

import { useMessages } from "#i18n";
import { AccountMenu } from "@/components/auth/account-menu";
import { getViewer } from "@/components/auth/viewer";
import { UserIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { isStaffRole } from "@/lib/auth/session";

// Nút tài khoản trên header. Đã đăng nhập: menu tài khoản (Đơn của tôi, Đăng xuất); chưa: link tới trang đăng nhập.
// Đọc cookie phiên nên là dữ liệu theo request: bọc trong <Suspense fallback={<GuestAccountLink />}>
// (bản chưa đăng nhập nằm sẵn trong static shell, phiên thật stream vào sau).

/** Chưa đăng nhập; cũng là fallback của Suspense. */
export function GuestAccountLink() {
  const t = useMessages();
  return (
    <Link
      href={ROUTES.login}
      aria-label={t.common.signIn}
      className="flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
    >
      <UserIcon />
      {/* Từ md ô tìm kiếm nằm cùng hàng: chỉ hiện icon tới xl để ô tìm kiếm đủ rộng. */}
      <span className="hidden sm:inline md:hidden xl:inline">{t.common.signIn}</span>
    </Link>
  );
}

export async function AccountLink() {
  const viewer = await getViewer();
  if (!viewer) return <GuestAccountLink />;
  return <AccountMenu fullName={viewer.fullName} email={viewer.email} isStaff={isStaffRole(viewer.role)} />;
}
