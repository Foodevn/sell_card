import type { NextRequest } from "next/server";

import { assertAdmin, assertStaff } from "@/lib/auth/session";
import { parseUpdateUserInput } from "@/models/dto/user.dto";
import { userService } from "@/services/user.service";

import { badRequest, serverError, toResponse } from "../_lib/respond";

// PATCH /api/admin/users/:id
//   body { role: "staff" }   -> đổi vai trò (chỉ quản trị)
//   body { locked: true }    -> khóa / mở khóa tài khoản (nhân viên hoặc quản trị)
// -> { data: UserDetailDto } | { error } (400 / 401 / 403 / 404 / 409 / 500)
// Quyền luôn kiểm tra ở đây và trong service; nút bị ẩn ở giao diện không thay được việc này.
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body: unknown = await request.json().catch(() => null);
  const input = parseUpdateUserInput(body);
  if (!input.ok) return badRequest(input.error);

  if (input.data.action === "role") {
    const { role } = input.data;
    try {
      const auth = await assertAdmin();
      if (!auth.ok) return auth.response;
      return toResponse(await userService.changeRole(auth.profile, id, role));
    } catch (error) {
      return serverError("Không đổi được vai trò", error);
    }
  }

  const { locked } = input.data;
  try {
    const auth = await assertStaff();
    if (!auth.ok) return auth.response;
    return toResponse(await userService.setLocked(auth.profile, id, locked));
  } catch (error) {
    return serverError(locked ? "Không khóa được tài khoản" : "Không mở khóa được tài khoản", error);
  }
}
