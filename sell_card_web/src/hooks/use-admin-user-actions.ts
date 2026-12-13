import { API_ROUTES } from "@/constants/routes";
import type { UserRole } from "@/constants/users";

// Thao tác quản trị trên một người dùng: gọi API /api/admin/users/:id (Route Handler -> service -> repository).
// Server kiểm tra quyền (đổi vai trò: quản trị; khóa / mở khóa, gửi email: nhân viên) và luật nghiệp vụ,
// không tin vào việc nút bị ẩn ở giao diện. Lỗi trả về là câu tiếng Việt từ server, hiện thẳng cho người dùng.
// Thành công thì component gọi router.refresh() để trang (Server Component) đọc lại vai trò / trạng thái mới.

export type AdminActionResult = { ok: true } | { ok: false; error: string };

interface AdminUserActions {
  updateRole(userId: string, role: UserRole): Promise<AdminActionResult>;
  setLocked(userId: string, locked: boolean): Promise<AdminActionResult>;
  sendPasswordReset(userId: string): Promise<AdminActionResult>;
}

/** Gọi API, đọc `{ error }` khi lỗi; `failure` là câu dự phòng khi server không trả lỗi đọc được. */
async function callApi(url: string, init: RequestInit, failure: string): Promise<AdminActionResult> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
  } catch {
    return { ok: false, error: `${failure}: không kết nối được máy chủ, kiểm tra mạng rồi thử lại.` };
  }
  if (response.ok) return { ok: true };

  const body: unknown = await response.json().catch(() => null);
  const error =
    typeof body === "object" && body !== null && "error" in body && typeof body.error === "string" ? body.error : null;
  return { ok: false, error: error ?? `${failure} (lỗi ${response.status}).` };
}

const adminUserActions: AdminUserActions = {
  updateRole: (userId, role) =>
    callApi(API_ROUTES.adminUser(userId), { method: "PATCH", body: JSON.stringify({ role }) }, "Chưa lưu được vai trò"),
  setLocked: (userId, locked) =>
    callApi(
      API_ROUTES.adminUser(userId),
      { method: "PATCH", body: JSON.stringify({ locked }) },
      locked ? "Chưa khóa được tài khoản" : "Chưa mở khóa được tài khoản",
    ),
  sendPasswordReset: (userId) =>
    callApi(API_ROUTES.adminUserPasswordReset(userId), { method: "POST" }, "Chưa gửi được email"),
};

export function useAdminUserActions(): AdminUserActions {
  return adminUserActions;
}
