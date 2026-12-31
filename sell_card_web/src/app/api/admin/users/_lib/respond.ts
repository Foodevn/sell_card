import "server-only";

import { NextResponse } from "next/server";

import type { ErrorText } from "@/i18n/types";
import { errorResponse } from "@/lib/error-response";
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

export async function toResponse<T>(result: UserActionResult<T>): Promise<NextResponse> {
  if (result.ok) return NextResponse.json({ data: result.data });
  return errorResponse(result.error, HTTP_STATUS[result.code]);
}

/** Lỗi bất ngờ (database, Supabase Auth, thiếu cấu hình): ghi log ở server, không gửi chi tiết xuống trình duyệt. */
export function serverError(context: string, error: unknown, message: ErrorText): Promise<NextResponse> {
  console.error(`[api/admin/users] ${context}:`, error);
  return errorResponse(message, 500);
}
