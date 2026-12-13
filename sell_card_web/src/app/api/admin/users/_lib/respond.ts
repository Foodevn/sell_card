import "server-only";

import { NextResponse } from "next/server";

import type { UserActionErrorCode, UserActionResult } from "@/services/user.service";

// Dùng chung cho các Route Handler /api/admin/users/**: đổi kết quả của userService sang response
// { data } hoặc { error } kèm mã HTTP. Thư mục _lib (có dấu gạch dưới) không thành route.

const HTTP_STATUS: Record<UserActionErrorCode, number> = {
  bad_request: 400,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
};

export function toResponse<T>(result: UserActionResult<T>): NextResponse {
  if (result.ok) return NextResponse.json({ data: result.data });
  return NextResponse.json({ error: result.error }, { status: HTTP_STATUS[result.code] });
}

export function badRequest(error: string): NextResponse {
  return NextResponse.json({ error }, { status: 400 });
}

/** Lỗi bất ngờ (database, Supabase Auth, thiếu cấu hình): ghi log ở server, không gửi chi tiết xuống trình duyệt. */
export function serverError(what: string, error: unknown): NextResponse {
  console.error(`[api/admin/users] ${what}:`, error);
  return NextResponse.json({ error: `${what}: máy chủ gặp lỗi, thử lại sau.` }, { status: 500 });
}
