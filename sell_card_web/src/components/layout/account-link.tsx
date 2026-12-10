import Link from "next/link";

import { UserIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";

// Nút tài khoản trên header. Chưa có phiên đăng nhập nên luôn dẫn tới trang đăng nhập;
// khi nối Supabase Auth thì đổi thành menu tài khoản (đơn hàng, địa chỉ, đăng xuất).
export function AccountLink() {
  return (
    <Link
      href={ROUTES.login}
      aria-label="Đăng nhập"
      className="flex h-full items-center gap-2 px-3 font-mono text-sm whitespace-nowrap hover:bg-cell focus-visible:-outline-offset-2 sm:px-5"
    >
      <UserIcon />
      {/* Từ md ô tìm kiếm nằm cùng hàng: chỉ hiện icon tới xl để ô tìm kiếm đủ rộng. */}
      <span className="hidden sm:inline md:hidden xl:inline">Đăng nhập</span>
    </Link>
  );
}
