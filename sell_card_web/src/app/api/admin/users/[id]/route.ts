import type { NextRequest } from "next/server";

import { assertAdmin, assertStaff } from "@/lib/auth/session";
import { errorResponse } from "@/lib/error-response";
import { parseUpdateUserInput } from "@/models/dto/user.dto";
import { userService } from "@/services/user.service";

import { serverError, toResponse } from "../_lib/respond";

// PATCH /api/admin/users/:id
//   body { role: "staff" }   -> đổi vai trò (chỉ quản trị)
//   body { locked: true }    -> khóa / mở khóa tài khoản (nhân viên hoặc quản trị)
// -> { data: UserDetailDto } | { error } (400 / 401 / 403 / 404 / 409 / 500)
// Quyền luôn kiểm tra ở đây và trong service; nút bị ẩn ở giao diện không thay được việc này.
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body: unknown = await request.json().catch(() => null);
  const input = parseUpdateUserInput(body);
  if (!input.ok) return errorResponse(input.error, 400);

  if (input.data.action === "role") {
    const { role } = input.data;
    try {
      const auth = await assertAdmin();
      if (!auth.ok) return auth.response;
      return toResponse(await userService.changeRole(auth.profile, id, role));
    } catch (error) {
      return serverError("đổi vai trò", error, (t) => t.user.roleFailed);
    }
  }

  const { locked } = input.data;
  try {
    const auth = await assertStaff();
    if (!auth.ok) return auth.response;
    return toResponse(await userService.setLocked(auth.profile, id, locked));
  } catch (error) {
    return serverError("khóa / mở khóa", error, (t) => (locked ? t.user.lockFailed : t.user.unlockFailed));
  }
}
