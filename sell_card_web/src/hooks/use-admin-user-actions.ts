import type { UserRole } from "@/constants/users";

// Thao tác quản trị trên một người dùng.
//
// CHƯA nối database: mọi hàm trả về lỗi "chưa lưu được", không giả vờ thành công.
// Khi có Supabase: gọi API /api/admin/users/:id (Route Handler -> controller -> service -> repository).
// Server PHẢI kiểm tra người gọi là quản trị trước khi đổi gì (đọc phiên Supabase + vai trò trong `profiles`),
// không tin vào việc nút bị ẩn ở giao diện.

export type AdminActionResult = { ok: true } | { ok: false; error: string };

interface AdminUserActions {
  updateRole(userId: string, role: UserRole): Promise<AdminActionResult>;
  setLocked(userId: string, locked: boolean): Promise<AdminActionResult>;
  sendPasswordReset(userId: string): Promise<AdminActionResult>;
}

function notConnected(what: string): AdminActionResult {
  return { ok: false, error: `${what}: trang quản trị chưa nối với database (Supabase).` };
}

const adminUserActions: AdminUserActions = {
  updateRole: async () => notConnected("Chưa lưu được vai trò"),
  setLocked: async (_userId, locked) => notConnected(locked ? "Chưa khóa được tài khoản" : "Chưa mở khóa được tài khoản"),
  sendPasswordReset: async () => notConnected("Chưa gửi được email"),
};

export function useAdminUserActions(): AdminUserActions {
  return adminUserActions;
}
