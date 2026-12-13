import {
  USER_PARAMS,
  isUserRole,
  isUserSortOption,
  isUserStatus,
  type SignUpMethod,
  type UserRole,
  type UserSortOption,
  type UserStatus,
} from "@/constants/users";
import type { User } from "@/models/user.model";

import type { ParseResult } from "./card.dto";

// DTO người dùng cho trang quản trị. Ngày gửi ra dạng chuỗi ISO (YYYY-MM-DD) để dùng được ở cả client.

export interface UserSummaryDto {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  signUpMethod: SignUpMethod;
  orderCount: number;
  totalSpentVnd: number;
  /** YYYY-MM-DD */
  createdAt: string;
  /** YYYY-MM-DD, null nếu chưa đăng nhập lần nào. */
  lastSignInAt: string | null;
}

export interface UserDetailDto extends UserSummaryDto {
  marketingOptIn: boolean;
  note: string | null;
}

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

export function toUserSummaryDto(user: User): UserSummaryDto {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    signUpMethod: user.signUpMethod,
    orderCount: user.orderCount,
    totalSpentVnd: user.totalSpentVnd,
    createdAt: isoDate(user.createdAt),
    lastSignInAt: user.lastSignInAt ? isoDate(user.lastSignInAt) : null,
  };
}

export function toUserDetailDto(user: User): UserDetailDto {
  return { ...toUserSummaryDto(user), marketingOptIn: user.marketingOptIn, note: user.note };
}

export interface ListUsersQueryDto {
  q?: string;
  role?: UserRole;
  status?: UserStatus;
  sort: UserSortOption;
  page: number;
  limit: number;
}

export const USERS_PAGE_SIZE = 20;

export function parseListUsersQuery(params: URLSearchParams): ParseResult<ListUsersQueryDto> {
  const q = params.get(USER_PARAMS.q)?.trim() || undefined;

  const role = params.get(USER_PARAMS.role) || undefined;
  if (role !== undefined && !isUserRole(role)) return { ok: false, error: `vai trò không hợp lệ: ${role}` };

  const status = params.get(USER_PARAMS.status) || undefined;
  if (status !== undefined && !isUserStatus(status)) return { ok: false, error: `trạng thái không hợp lệ: ${status}` };

  const sort = params.get(USER_PARAMS.sort) || "newest";
  if (!isUserSortOption(sort)) return { ok: false, error: `sắp xếp không hợp lệ: ${sort}` };

  const pageParam = params.get(USER_PARAMS.page);
  const page = pageParam === null ? 1 : Number(pageParam);
  if (!Number.isInteger(page) || page < 1) return { ok: false, error: "trang phải là số nguyên từ 1" };

  return { ok: true, data: { q, role, status, sort, page, limit: USERS_PAGE_SIZE } };
}

export interface UserPageDto {
  items: UserSummaryDto[];
  total: number;
  page: number;
  pageCount: number;
  limit: number;
}

/** Số người dùng theo vai trò và trạng thái (ô thống kê đầu trang). */
export interface UserStatsDto {
  total: number;
  byRole: Record<UserRole, number>;
  byStatus: Record<UserStatus, number>;
}

/** Body của PATCH /api/admin/users/:id — mỗi lần một việc: `{ role }` (đổi vai trò) hoặc `{ locked }` (khóa / mở khóa). */
export type UpdateUserInputDto = { action: "role"; role: UserRole } | { action: "lock"; locked: boolean };

export function parseUpdateUserInput(body: unknown): ParseResult<UpdateUserInputDto> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Dữ liệu gửi lên không hợp lệ." };
  }
  const { role, locked } = body as Record<string, unknown>;

  if (role !== undefined && locked !== undefined) {
    return { ok: false, error: "Mỗi lần chỉ đổi vai trò hoặc khóa / mở khóa, không làm cả hai." };
  }
  if (role !== undefined) {
    if (typeof role !== "string" || !isUserRole(role)) return { ok: false, error: `Vai trò không hợp lệ: ${String(role)}.` };
    return { ok: true, data: { action: "role", role } };
  }
  if (locked !== undefined) {
    if (typeof locked !== "boolean") return { ok: false, error: "`locked` phải là true hoặc false." };
    return { ok: true, data: { action: "lock", locked } };
  }
  return { ok: false, error: "Thiếu `role` hoặc `locked`." };
}
