import { useMemo } from "react";

import { useAdminMessages } from "#i18n";
import { API_ROUTES } from "@/constants/routes";
import type { UserRole } from "@/constants/users";
import type { AdminMessages } from "@/i18n/types";

// Thao tác quản trị trên một người dùng: gọi API /api/admin/users/:id (Route Handler -> service -> repository).
// Server kiểm tra quyền (đổi vai trò: quản trị; khóa / mở khóa, gửi email: nhân viên) và luật nghiệp vụ,
// không tin vào việc nút bị ẩn ở giao diện. Lỗi trả về là câu theo ngôn ngữ đang xem, hiện thẳng cho người dùng.
// Thành công thì component gọi router.refresh() để trang (Server Component) đọc lại vai trò / trạng thái mới.

export type AdminActionResult = { ok: true } | { ok: false; error: string };

interface AdminUserActions {
  updateRole(userId: string, role: UserRole): Promise<AdminActionResult>;
  setLocked(userId: string, locked: boolean): Promise<AdminActionResult>;
  sendPasswordReset(userId: string): Promise<AdminActionResult>;
}

type AdminText = AdminMessages["admin"];

/** Gọi API, đọc `{ error }` khi lỗi; `what` là việc chưa làm được, ghép trước lý do khi server không trả câu lỗi. */
async function callApi(url: string, init: RequestInit, what: string, text: AdminText): Promise<AdminActionResult> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
  } catch {
    return { ok: false, error: text.offline(what) };
  }
  if (response.ok) return { ok: true };

  const body: unknown = await response.json().catch(() => null);
  const error =
    typeof body === "object" && body !== null && "error" in body && typeof body.error === "string" ? body.error : null;
  return { ok: false, error: error ?? text.failedWith(what, response.status) };
}

function createActions(text: AdminText): AdminUserActions {
  const patch = (userId: string, change: { role: UserRole } | { locked: boolean }, what: string) =>
    callApi(API_ROUTES.adminUser(userId), { method: "PATCH", body: JSON.stringify(change) }, what, text);

  return {
    updateRole: (userId, role) => patch(userId, { role }, text.user.roleFailed),
    setLocked: (userId, locked) => patch(userId, { locked }, locked ? text.user.lockFailed : text.user.unlockFailed),
    sendPasswordReset: (userId) =>
      callApi(API_ROUTES.adminUserPasswordReset(userId), { method: "POST" }, text.user.resetFailed, text),
  };
}

export function useAdminUserActions(): AdminUserActions {
  const { admin } = useAdminMessages();
  return useMemo(() => createActions(admin), [admin]);
}
