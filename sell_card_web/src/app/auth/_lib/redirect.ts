import { NextResponse } from "next/server";

// Dùng chung cho các Route Handler trong app/auth (thư mục _lib không thành route).

/**
 * Chuyển hướng 303 tới đường dẫn nội bộ (đã kiểm tra bằng safeNextPath).
 * - Location tương đối: không phụ thuộc host mà server nhìn thấy (sau proxy / Docker host có thể khác host trình duyệt),
 *   trình duyệt tự ghép với origin đang mở, nơi cookie phiên vừa được ghi.
 * - 303: trình duyệt luôn mở trang đích bằng GET (kể cả sau POST đăng xuất).
 * - Cookie phiên ghi qua cookies() (lib/supabase/server.ts) được Next.js gộp vào response này.
 * - no-store: response có Set-Cookie chứa token, CDN / proxy không được cache.
 */
export function redirectTo(path: string): NextResponse {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0" },
  });
}
