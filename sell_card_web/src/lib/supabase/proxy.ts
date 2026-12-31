// Làm mới phiên đăng nhập Supabase trong proxy (src/proxy.ts), trước khi trang render.
// Server Component không ghi được cookie nên token hết hạn phải được đổi ở đây,
// rồi ghi vào cả request (để trang đang render đọc được) lẫn response (để trình duyệt lưu lại).

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseConfig, getSupabaseServerUrl, sessionCookieOptions, type AuthScope } from "./config";

/** /admin và /api/admin dùng phiên quản trị, còn lại dùng phiên của khách. */
function scopeOf(pathname: string): AuthScope {
  return /^\/(api\/)?admin(\/|$)/.test(pathname) ? "admin" : "shop";
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(getSupabaseServerUrl(), getSupabaseConfig().publishableKey, {
    cookieOptions: sessionCookieOptions(scopeOf(request.nextUrl.pathname)),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        // Cache-Control: no-store... để CDN không cache response chứa token của người này cho người khác.
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  // Không chèn code giữa createServerClient và getClaims: getClaims kiểm tra JWT và tự đổi token
  // khi hết hạn (gọi setAll ở trên). Chưa đăng nhập (không có cookie) thì không gọi mạng.
  await supabase.auth.getClaims();

  // Trả nguyên `response`: nếu tạo NextResponse mới thì phải copy cookie sang, không thì người dùng bị đăng xuất.
  return response;
}
