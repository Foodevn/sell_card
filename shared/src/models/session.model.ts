import type { UserRole } from "@shared/constants/users";

// Phiên đăng nhập như trình duyệt được biết (GET /api/session). Không có vai trò thì không thấy nút quản trị,
// nhưng quyền thật luôn do server kiểm tra ở từng API.

export interface SessionUser {
  id: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  role: UserRole;
}

export const OAUTH_PROVIDERS = ["google", "facebook"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export interface SessionDto {
  user: SessionUser | null;
  /** Các cách đăng nhập nhanh server đã cấu hình; chưa cấu hình thì không hiện nút. */
  providers: OAuthProvider[];
}

export function isOAuthProvider(value: unknown): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly unknown[]).includes(value);
}

export function isStaffRole(role: UserRole): boolean {
  return role === "staff" || role === "admin";
}
