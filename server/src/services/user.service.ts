import { USER_ROLES, USER_STATUSES, type UserRole, type UserSortOption } from "@shared/constants/users";
import type { Locale } from "@shared/i18n/config";
import type { ErrorText } from "@shared/i18n/types";
import {
  toUserDetailDto,
  toUserSummaryDto,
  type ListUsersQueryDto,
  type UserDetailDto,
  type UserPageDto,
  type UserStatsDto,
} from "@shared/models/dto/user.dto";
import { isStaffRole, type SessionUser } from "@shared/models/session.model";
import type { User } from "@shared/models/user.model";

import { userRepository } from "../repositories/user.repository";
import { authService } from "./auth.service";

// Service người dùng cho trang quản trị: lọc, sắp xếp, phân trang, thống kê; đổi vai trò, khóa / mở khóa,
// gửi email đặt lại mật khẩu kèm luật nghiệp vụ (không tự thao tác trên mình, luôn còn ít nhất một quản trị...).

const collator = new Intl.Collator("vi");

/** Tên tiếng Việt xếp theo tên gọi (chữ cuối), rồi tới họ và tên đệm. */
const givenName = (user: User) => user.fullName.split(" ").at(-1) ?? user.fullName;

const SORTERS: Record<UserSortOption, (a: User, b: User) => number> = {
  newest: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  oldest: (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  name: (a, b) => collator.compare(givenName(a), givenName(b)) || collator.compare(a.fullName, b.fullName),
  spent: (a, b) => b.totalSpentVnd - a.totalSpentVnd,
  // Chưa đăng nhập lần nào thì xếp cuối.
  "recent-sign-in": (a, b) => (b.lastSignInAt?.getTime() ?? 0) - (a.lastSignInAt?.getTime() ?? 0),
};

/** Người đang thao tác. */
export type UserActor = Pick<SessionUser, "id" | "role">;

/** Lỗi nghiệp vụ; controller đổi sang mã HTTP (400 / 403 / 404 / 409 / 429). */
export type UserActionErrorCode = "bad_request" | "forbidden" | "not_found" | "conflict" | "rate_limited";

export type UserActionResult<T = UserDetailDto> =
  | { ok: true; data: T }
  | { ok: false; code: UserActionErrorCode; error: ErrorText };

const fail = (code: UserActionErrorCode, error: ErrorText) => ({ ok: false, code, error }) as const;

const NOT_FOUND = fail("not_found", (t) => t.user.notFound);

/** Đọc lại sau khi ghi để trả về trạng thái mới nhất. */
async function reload(id: string): Promise<UserActionResult> {
  const user = await userRepository.findById(id);
  return user ? { ok: true, data: toUserDetailDto(user) } : NOT_FOUND;
}

export const userService = {
  async listUsers(query: ListUsersQueryDto): Promise<UserPageDto> {
    const users = await userRepository.findMany(query);
    const sorted = [...users].sort(SORTERS[query.sort]);

    const pageCount = Math.max(1, Math.ceil(sorted.length / query.limit));
    const page = Math.min(query.page, pageCount);
    const start = (page - 1) * query.limit;

    return {
      items: sorted.slice(start, start + query.limit).map(toUserSummaryDto),
      total: sorted.length,
      page,
      pageCount,
      limit: query.limit,
    };
  },

  async getUser(id: string): Promise<UserDetailDto | null> {
    const user = await userRepository.findById(id);
    return user ? toUserDetailDto(user) : null;
  },

  async getStats(): Promise<UserStatsDto> {
    const users = await userRepository.findMany();
    const count = <T extends string>(values: readonly T[], pick: (user: User) => T) =>
      Object.fromEntries(values.map((value) => [value, users.filter((user) => pick(user) === value).length])) as Record<
        T,
        number
      >;

    return {
      total: users.length,
      byRole: count(USER_ROLES, (user) => user.role),
      byStatus: count(USER_STATUSES, (user) => user.status),
    };
  },

  /** Chỉ quản trị. Không tự đổi vai trò của mình; không hạ quyền quản trị cuối cùng. */
  async changeRole(actor: UserActor, userId: string, role: UserRole): Promise<UserActionResult> {
    if (actor.role !== "admin") return fail("forbidden", (t) => t.user.adminOnly);
    if (actor.id === userId) {
      return fail("forbidden", (t) => t.user.ownRole);
    }

    const user = await userRepository.findById(userId);
    if (!user) return NOT_FOUND;
    if (user.role === role) return { ok: true, data: toUserDetailDto(user) };

    const result = await userRepository.updateRole(userId, role);
    if (result === "last-admin") return fail("conflict", (t) => t.user.lastAdmin(t.userRoles[role]));
    return result === "not-found" ? NOT_FOUND : reload(userId);
  },

  /** Nhân viên hoặc quản trị. Không tự khóa / mở khóa mình; nhân viên không khóa / mở khóa được quản trị. */
  async setLocked(actor: UserActor, userId: string, locked: boolean): Promise<UserActionResult> {
    if (!isStaffRole(actor.role)) return fail("forbidden", (t) => t.user.cannotLock);
    if (actor.id === userId) return fail("forbidden", (t) => t.user.ownLock);

    const user = await userRepository.findById(userId);
    if (!user) return NOT_FOUND;
    if (user.role === "admin" && actor.role !== "admin") {
      return fail("forbidden", (t) => t.user.lockAdmin);
    }
    // Đã đúng trạng thái (vd. bấm hai lần, hoặc người khác vừa làm): không gọi lại.
    if ((user.status === "locked") === locked) return { ok: true, data: toUserDetailDto(user) };

    if (!(await userRepository.setLocked(userId, locked))) return NOT_FOUND;
    return reload(userId);
  },

  /** Nhân viên hoặc quản trị. Gửi link đặt lại mật khẩu tới email của người dùng. */
  async sendPasswordReset(actor: UserActor, userId: string, locale: Locale): Promise<UserActionResult<{ email: string }>> {
    if (!isStaffRole(actor.role)) return fail("forbidden", (t) => t.user.cannotReset);

    const user = await userRepository.findById(userId);
    if (!user) return NOT_FOUND;
    if (!user.email) {
      return fail("bad_request", (t) => t.user.noEmail);
    }
    if (user.status === "locked") {
      return fail("conflict", (t) => t.user.isLocked);
    }

    if (!(await authService.emailPasswordReset({ id: user.id, email: user.email }, locale))) {
      return fail("rate_limited", (t) => t.user.emailLimited);
    }
    return { ok: true, data: { email: user.email } };
  },
};
