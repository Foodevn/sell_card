// Proxy (tên mới của middleware từ Next.js 16): chạy trước mỗi request khớp `matcher`.
// Hiện chỉ làm mới phiên đăng nhập Supabase; chưa chặn trang nào.
// Kiểm tra quyền (ví dụ /admin) vẫn phải làm trong từng trang/Server Function, không chỉ dựa vào proxy.

import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Mọi đường dẫn, trừ file tĩnh, ảnh tối ưu, favicon và file ảnh trong public/.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
