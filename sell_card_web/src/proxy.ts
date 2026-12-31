// Proxy (tên mới của middleware từ Next.js 16): chạy trước mỗi request khớp `matcher`.
// 1. Chọn ngôn ngữ: URL không có mã ngôn ngữ (/cards), proxy mở bản /vi/cards hoặc /en/cards theo cookie.
// 2. Làm mới phiên đăng nhập Supabase.
// Kiểm tra quyền (ví dụ /admin) vẫn phải làm trong từng trang/Server Function, không chỉ dựa vào proxy.

import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_COOKIE, toLocale } from "@/i18n/config";
import { updateSession } from "@/lib/supabase/proxy";

/** Route Handler, không phải trang: không có bản theo ngôn ngữ. */
const NOT_A_PAGE = /^\/(api|auth)(\/|$)/;

export async function proxy(request: NextRequest) {
  const { nextUrl } = request;
  if (NOT_A_PAGE.test(nextUrl.pathname)) return updateSession(request, () => NextResponse.next({ request }));

  const target = nextUrl.clone();
  target.pathname = `/${toLocale(request.cookies.get(LOCALE_COOKIE)?.value)}${nextUrl.pathname}`;
  return updateSession(request, () => NextResponse.rewrite(target, { request }));
}

export const config = {
  matcher: [
    // Mọi đường dẫn, trừ file tĩnh, ảnh tối ưu, favicon và file ảnh trong public/.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
