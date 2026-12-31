import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { isStaffRole } from "@shared/models/session.model";
import { DashboardIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { useMessages } from "@/i18n/messages";

/**
 * Nút mở trang quản trị trên header: chỉ hiện với nhân viên / quản trị (từ md; nhỏ hơn thì nằm trong menu tài khoản).
 * Chỉ ẩn / hiện nút; quyền thật do server kiểm tra ở từng API.
 */
export function AdminLink() {
  const { header } = useMessages();
  const { user } = useSession();
  if (!user || !isStaffRole(user.role)) return null;

  return (
    <div className="hidden border-l border-rule md:block">
      <Link
        to={ROUTES.adminOrders}
        aria-label={header.adminSite}
        className="flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
      >
        <DashboardIcon />
        <span className="hidden xl:inline">{header.admin}</span>
      </Link>
    </div>
  );
}
