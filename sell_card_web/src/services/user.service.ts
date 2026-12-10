import "server-only";

import { USER_ROLES, USER_STATUSES, type UserSortOption } from "@/constants/users";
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

// Service người dùng cho trang quản trị: lọc, sắp xếp, phân trang, thống kê.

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
};
