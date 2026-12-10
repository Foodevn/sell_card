import "server-only";

import type { UserRole, UserStatus } from "@/constants/users";
import { normalize } from "@/lib/text";
import type { User } from "@/models/user.model";

import { SAMPLE_USERS } from "./sample-data/users";

// Repository người dùng: tầng DUY NHẤT đọc dữ liệu người dùng.
// Hiện đọc dữ liệu mẫu trong bộ nhớ; khi có Supabase thì đọc bảng `profiles` (chỉ bằng khoá service_role
// ở server, sau khi đã kiểm tra người gọi là quản trị). Service / UI không phải đổi.

export interface FindUsersFilter {
  q?: string;
  role?: UserRole;
  status?: UserStatus;
}

/** Tìm theo tên (bỏ dấu), email hoặc số điện thoại (bỏ khoảng trắng, dấu chấm). */
function matchesKeyword(user: User, keyword: string): boolean {
  const digits = keyword.replace(/[\s.-]/g, "");
  if (/^\+?\d{3,}$/.test(digits) && user.phone?.includes(digits.replace(/^\+84/, "0"))) return true;
  const haystack = normalize([user.fullName, user.email ?? ""].join(" "));
  return normalize(keyword)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export const userRepository = {
  async findMany(filter: FindUsersFilter): Promise<User[]> {
    return SAMPLE_USERS.filter(
      (user) =>
        (!filter.role || user.role === filter.role) &&
        (!filter.status || user.status === filter.status) &&
        (!filter.q || matchesKeyword(user, filter.q)),
    );
  },

  async findAll(): Promise<User[]> {
    return SAMPLE_USERS;
  },

  async findById(id: string): Promise<User | null> {
    return SAMPLE_USERS.find((user) => user.id === id) ?? null;
  },
};
