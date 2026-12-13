import "server-only";

import type { UserRole, UserStatus } from "@/constants/users";
import { normalize } from "@/lib/text";
import type { User } from "@/models/user.model";

import { SAMPLE_ORDERS } from "./sample-data/orders";
import { SAMPLE_USERS, type UserRecord } from "./sample-data/users";

// Repository người dùng: tầng DUY NHẤT đọc dữ liệu người dùng.
// Hiện đọc dữ liệu mẫu trong bộ nhớ; khi có Supabase thì đọc view `user_overview` (profiles + auth.users +
// thống kê đơn, xem sql/tcg_shop_schema.sql) chỉ bằng khoá service_role ở server, sau khi đã kiểm tra người gọi
// là quản trị. Service / UI không phải đổi.

/**
 * Gắn số đơn và tổng đã chi (từ bảng đơn hàng), như một view trong database.
 * Số đơn đếm mọi đơn; tổng đã chi chỉ tính đơn đã giao.
 * Dữ liệu mẫu: khách phải đăng nhập mới đặt được, nên lần đăng nhập gần nhất không sớm hơn đơn mới nhất.
 */
function withOrderStats(record: UserRecord): User {
  const orders = SAMPLE_ORDERS.filter((order) => order.userId === record.id);
  const lastOrderAt = Math.max(0, ...orders.map((order) => order.createdAt.getTime()));
  const lastSignInAt =
    record.lastSignInAt && record.lastSignInAt.getTime() < lastOrderAt ? new Date(lastOrderAt) : record.lastSignInAt;
  return {
    ...record,
    lastSignInAt,
    orderCount: orders.length,
    totalSpentVnd: orders
      .filter((order) => order.status === "delivered")
      .reduce((sum, order) => sum + order.totalVnd, 0),
  };
}

const USERS: User[] = SAMPLE_USERS.map(withOrderStats);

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
    return USERS.filter(
      (user) =>
        (!filter.role || user.role === filter.role) &&
        (!filter.status || user.status === filter.status) &&
        (!filter.q || matchesKeyword(user, filter.q)),
    );
  },

  async findAll(): Promise<User[]> {
    return USERS;
  },

  async findById(id: string): Promise<User | null> {
    return USERS.find((user) => user.id === id) ?? null;
  },
};
