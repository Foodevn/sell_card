import "server-only";

import { cache } from "react";

import { ROUTES } from "@/constants/routes";
import { USER_ROLE_LABELS, USER_ROLES, USER_STATUSES, type UserRole, type UserSortOption } from "@/constants/users";
import { isStaffRole, requireStaff, type SessionProfile } from "@/lib/auth/session";
import type { User } from "@/models/user.model";
import {
  toUserDetailDto,
  toUserSummaryDto,
  type ListUsersQueryDto,
  type UserDetailDto,
  type UserPageDto,
  type UserStatsDto,
} from "@/models/dto/user.dto";
import { userRepository } from "@/repositories/user.repository";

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

/**
 * Repository đọc mọi người dùng bằng khóa secret (bỏ qua RLS), nên service tự kiểm tra người xem là nhân viên
 * trước khi đọc, kể cả khi trang đã kiểm tra (chưa đăng nhập: về trang đăng nhập; không phải nhân viên: 404).
 * cache(): nhiều lần gọi trong cùng một lần render chỉ đọc phiên một lần.
 */
const ensureStaff = cache((nextPath: string) => requireStaff(nextPath));

/** Người đang thao tác (lấy từ assertStaff / assertAdmin trong Route Handler). */
export type UserActor = Pick<SessionProfile, "id" | "role">;

/** Lỗi nghiệp vụ; Route Handler đổi sang mã HTTP (400 / 403 / 404 / 409 / 429). */
export type UserActionErrorCode = "bad_request" | "forbidden" | "not_found" | "conflict" | "rate_limited";

export type UserActionResult<T = UserDetailDto> =
  | { ok: true; data: T }
  | { ok: false; code: UserActionErrorCode; error: string };

const fail = (code: UserActionErrorCode, error: string) => ({ ok: false, code, error }) as const;

const NOT_FOUND = fail("not_found", "Không tìm thấy người dùng này.");

/** Đọc lại sau khi ghi để trả về trạng thái mới nhất (status "locked" do view tính từ auth.users). */
async function reload(id: string): Promise<UserActionResult> {
  const user = await userRepository.findById(id);
  return user ? { ok: true, data: toUserDetailDto(user) } : NOT_FOUND;
}

export const userService = {
  async listUsers(query: ListUsersQueryDto): Promise<UserPageDto> {
    await ensureStaff(ROUTES.adminUsers);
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
    await ensureStaff(ROUTES.adminUser(id));
    const user = await userRepository.findById(id);
    return user ? toUserDetailDto(user) : null;
  },

  async getStats(): Promise<UserStatsDto> {
    await ensureStaff(ROUTES.adminUsers);
    const users = await userRepository.findAll();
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
    if (actor.role !== "admin") return fail("forbidden", "Chỉ quản trị mới đổi được vai trò người dùng.");
    if (actor.id === userId) {
      return fail("forbidden", "Bạn không thể tự đổi vai trò của chính mình. Nhờ một quản trị khác làm việc này.");
    }

    const user = await userRepository.findById(userId);
    if (!user) return NOT_FOUND;
    if (user.role === role) return { ok: true, data: toUserDetailDto(user) };

    if (user.role === "admin" && (await userRepository.countByRole("admin", { excludeId: userId })) === 0) {
      return fail(
        "conflict",
        `Đây là quản trị cuối cùng, không đổi thành ${USER_ROLE_LABELS[role]} được. Hãy cấp quyền quản trị cho người khác trước.`,
      );
    }

    if (!(await userRepository.updateRole(userId, role))) return NOT_FOUND;
    return reload(userId);
  },

  /** Nhân viên hoặc quản trị. Không tự khóa / mở khóa mình; nhân viên không khóa / mở khóa được quản trị. */
  async setLocked(actor: UserActor, userId: string, locked: boolean): Promise<UserActionResult> {
    if (!isStaffRole(actor.role)) return fail("forbidden", "Tài khoản của bạn không có quyền khóa / mở khóa người dùng.");
    if (actor.id === userId) return fail("forbidden", "Bạn không thể tự khóa hoặc mở khóa tài khoản của chính mình.");

    const user = await userRepository.findById(userId);
    if (!user) return NOT_FOUND;
    if (user.role === "admin" && actor.role !== "admin") {
      return fail("forbidden", "Nhân viên không khóa / mở khóa được tài khoản quản trị.");
    }
    // Đã đúng trạng thái (vd. bấm hai lần, hoặc người khác vừa làm): không gọi lại.
    if ((user.status === "locked") === locked) return { ok: true, data: toUserDetailDto(user) };

    if (!(await userRepository.setLocked(userId, locked))) return NOT_FOUND;
    return reload(userId);
  },

  /** Nhân viên hoặc quản trị. Supabase Auth gửi link đặt lại mật khẩu tới email của người dùng. */
  async sendPasswordReset(actor: UserActor, userId: string): Promise<UserActionResult<{ email: string }>> {
    if (!isStaffRole(actor.role)) return fail("forbidden", "Tài khoản của bạn không có quyền gửi email đặt lại mật khẩu.");

    const user = await userRepository.findById(userId);
    if (!user) return NOT_FOUND;
    if (!user.email) {
      return fail("bad_request", "Tài khoản này chưa có email (đăng nhập bằng mã OTP qua số điện thoại) nên không gửi được link đặt lại mật khẩu.");
    }
    if (user.status === "locked") {
      return fail("conflict", "Tài khoản đang bị khóa: mở khóa trước rồi mới gửi email đặt lại mật khẩu.");
    }

    const result = await userRepository.sendPasswordResetEmail(user.email);
    if (result === "rate_limited") {
      return fail("rate_limited", "Vừa gửi email cho tài khoản này hoặc đã hết hạn mức gửi email. Thử lại sau ít phút.");
    }
    return { ok: true, data: { email: user.email } };
  },
};
