import type { NextRequest } from "next/server";

import { assertStaff } from "@/lib/auth/session";
import { userService } from "@/services/user.service";

import { serverError, toResponse } from "../../_lib/respond";

// POST /api/admin/users/:id/password-reset (nhân viên hoặc quản trị, không cần body)
// -> { data: { email } } | { error } (400 không có email / 401 / 403 / 404 / 409 đang bị khóa / 429 gửi quá nhiều / 500)
export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const auth = await assertStaff();
    if (!auth.ok) return auth.response;
    return toResponse(await userService.sendPasswordReset(auth.profile, id));
  } catch (error) {
    return serverError("gửi email đặt lại mật khẩu", error, (t) => t.user.resetFailed);
  }
}
