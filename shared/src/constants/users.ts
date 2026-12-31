// Người dùng: vai trò, trạng thái tài khoản, cách đăng ký, sắp xếp và tham số URL của trang quản trị /admin/users.

export const USER_ROLES = ["customer", "staff", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "unverified", "locked"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

/** Cách người dùng tạo tài khoản (docs/spec.md: email, OTP số điện thoại, Google, Facebook). */
export const SIGN_UP_METHODS = ["email", "phone", "google", "facebook"] as const;
export type SignUpMethod = (typeof SIGN_UP_METHODS)[number];

export const USER_SORT_OPTIONS = ["newest", "oldest", "name", "spent", "recent-sign-in"] as const;
export type UserSortOption = (typeof USER_SORT_OPTIONS)[number];

/** Tên tham số trên URL: /admin/users?q=...&role=staff&status=locked&sort=spent&page=2 */
export const USER_PARAMS = {
  q: "q",
  role: "role",
  status: "status",
  sort: "sort",
  page: "page",
} as const;

export function isUserRole(value: string): value is UserRole {
  return (USER_ROLES as readonly string[]).includes(value);
}

export function isUserStatus(value: string): value is UserStatus {
  return (USER_STATUSES as readonly string[]).includes(value);
}

export function isUserSortOption(value: string): value is UserSortOption {
  return (USER_SORT_OPTIONS as readonly string[]).includes(value);
}
