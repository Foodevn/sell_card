import Link from "next/link";

import { DashboardIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";

// Nút mở trang quản trị trên header. Chưa có đăng nhập nên ai cũng thấy;
// khi nối Supabase Auth thì chỉ hiện với tài khoản nhân viên / quản trị.
export function AdminLink() {
  return (
    <Link
      href={ROUTES.adminOrders}
      aria-label="Trang quản trị"
      className="flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
    >
      <DashboardIcon />
      <span className="hidden xl:inline">Quản trị</span>
    </Link>
  );
}
