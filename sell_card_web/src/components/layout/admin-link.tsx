import Link from "next/link";

import { getViewer } from "@/components/auth/viewer";
import { DashboardIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";
import { isStaffRole } from "@/lib/auth/session";

// Nút mở trang quản trị trên header: chỉ hiện với nhân viên / quản trị (từ md; nhỏ hơn thì nằm trong menu tài khoản).
// Tự vẽ cả ô có viền trái để khách không thấy ô trống. Đọc cookie phiên: bọc trong <Suspense fallback={null}>.
// Chỉ ẩn / hiện nút; trang quản trị tự kiểm tra quyền (layouts/admin-layout.tsx, requireStaff).
export async function AdminLink() {
  const viewer = await getViewer();
  if (!viewer || !isStaffRole(viewer.role)) return null;

  return (
    <div className="hidden border-l border-rule md:block">
      <Link
        href={ROUTES.adminOrders}
        aria-label="Trang quản trị"
        className="flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
      >
        <DashboardIcon />
        <span className="hidden xl:inline">Quản trị</span>
      </Link>
    </div>
  );
}
