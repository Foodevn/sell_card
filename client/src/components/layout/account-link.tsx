import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { isStaffRole } from "@shared/models/session.model";
import { AccountMenu } from "@/components/auth/account-menu";
import { UserIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { useMessages } from "@/i18n/messages";

/** Nút tài khoản trên header. Đã đăng nhập: menu tài khoản (Đơn của tôi, Đăng xuất); chưa: link tới trang đăng nhập. */
export function AccountLink() {
  const t = useMessages();
  const { user } = useSession();
  if (user) return <AccountMenu fullName={user.fullName} email={user.email} isStaff={isStaffRole(user.role)} />;

  return (
    <Link
      to={ROUTES.login}
      aria-label={t.common.signIn}
      className="flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
    >
      <UserIcon />
      {/* Từ md ô tìm kiếm nằm cùng hàng: chỉ hiện icon tới xl để ô tìm kiếm đủ rộng. */}
      <span className="hidden sm:inline md:hidden xl:inline">{t.common.signIn}</span>
    </Link>
  );
}
