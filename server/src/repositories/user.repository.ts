import { randomUUID } from "node:crypto";

import { SIGN_UP_METHODS, type SignUpMethod, type UserRole, type UserStatus } from "@shared/constants/users";
import { normalize } from "@shared/lib/text";
import type { OAuthProvider } from "@shared/models/session.model";
import type { User } from "@shared/models/user.model";

import { execute, isDuplicateError, pool, select, selectOne, transaction, type Db } from "../db/pool";

// Repository người dùng: nơi DUY NHẤT đọc / ghi bảng users, oauth_accounts.
// Phần quản trị đọc view user_overview (users + thống kê đơn). Người gọi phải kiểm tra quyền trước.

interface UserOverviewRow {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  sign_up_method: SignUpMethod;
  marketing_opt_in: boolean;
  note: string | null;
  order_count: number;
  total_spent: number;
  created_at: Date;
  last_sign_in_at: Date | null;
}

/** Tên hiển thị khi chưa có họ tên: phần trước @ của email, rồi tới số điện thoại. */
function displayName(row: Pick<UserOverviewRow, "full_name" | "email" | "phone">): string {
  return row.full_name?.trim() || row.email?.split("@")[0] || row.phone || "Chưa đặt tên";
}

function toUser(row: UserOverviewRow): User {
  return {
    id: row.id,
    fullName: displayName(row),
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    signUpMethod: SIGN_UP_METHODS.includes(row.sign_up_method) ? row.sign_up_method : "email",
    marketingOptIn: Boolean(row.marketing_opt_in),
    orderCount: row.order_count,
    totalSpentVnd: row.total_spent,
    createdAt: row.created_at,
    lastSignInAt: row.last_sign_in_at,
    note: row.note,
  };
}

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

/** Phần tài khoản cần để kiểm tra đăng nhập. */
export interface Credentials {
  id: string;
  email: string | null;
  passwordHash: string | null;
  emailVerified: boolean;
  locked: boolean;
}

export interface NewEmailUser {
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string | null;
  marketingOptIn: boolean;
}

export interface OAuthProfile {
  provider: OAuthProvider;
  providerUserId: string;
  /** Chỉ điền khi Google / Facebook đã xác minh email này. */
  email: string | null;
  fullName: string | null;
}

export const userRepository = {
  // ---- Quản trị

  async findMany({ q, role, status }: FindUsersFilter = {}): Promise<User[]> {
    const conditions = [role && "role = ?", status && "status = ?"].filter(Boolean);
    const rows = await select<UserOverviewRow>(
      `SELECT * FROM user_overview ${conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""} ORDER BY created_at DESC, id`,
      [role, status].filter(Boolean),
    );
    const users = rows.map(toUser);
    return q ? users.filter((user) => matchesKeyword(user, q)) : users;
  },

  async findById(id: string): Promise<User | null> {
    const row = await selectOne<UserOverviewRow>("SELECT * FROM user_overview WHERE id = ?", [id]);
    return row && toUser(row);
  },

  /**
   * Đổi vai trò. "last-admin": đây là quản trị cuối cùng, không hạ quyền được. Khóa các dòng quản trị để hai người
   * hạ quyền lẫn nhau cùng lúc không làm shop hết quản trị.
   */
  async updateRole(id: string, role: UserRole): Promise<"updated" | "not-found" | "last-admin"> {
    return transaction(async (tx) => {
      const admins = await select<{ id: string }>("SELECT id FROM users WHERE role = 'admin' ORDER BY id FOR UPDATE", [], tx);
      if (role !== "admin" && admins.length === 1 && admins[0].id === id) return "last-admin";
      const { affectedRows } = await execute("UPDATE users SET role = ? WHERE id = ?", [role, id], tx);
      return affectedRows > 0 ? "updated" : "not-found";
    });
  },

  /** Khóa thì đăng xuất luôn mọi thiết bị. false nếu không có người dùng này. */
  async setLocked(id: string, locked: boolean): Promise<boolean> {
    return transaction(async (tx) => {
      const { affectedRows } = await execute(`UPDATE users SET locked_at = ${locked ? "UTC_TIMESTAMP(3)" : "NULL"} WHERE id = ?`, [id], tx);
      if (locked) await execute("DELETE FROM sessions WHERE user_id = ?", [id], tx);
      return affectedRows > 0;
    });
  },

  // ---- Đăng nhập, đăng ký

  async findCredentials(email: string): Promise<Credentials | null> {
    const row = await selectOne<{ id: string; email: string; password_hash: string | null; email_verified_at: Date | null; locked_at: Date | null }>(
      "SELECT id, email, password_hash, email_verified_at, locked_at FROM users WHERE email = ?",
      [email],
    );
    return (
      row && {
        id: row.id,
        email: row.email,
        passwordHash: row.password_hash,
        emailVerified: row.email_verified_at !== null,
        locked: row.locked_at !== null,
      }
    );
  },

  /** Trả về id; null nếu email đã có tài khoản. */
  async createWithEmail(user: NewEmailUser): Promise<string | null> {
    const id = randomUUID();
    try {
      await execute(
        "INSERT INTO users (id, email, password_hash, full_name, phone, marketing_opt_in, sign_up_method) VALUES (?, ?, ?, ?, ?, ?, 'email')",
        [id, user.email, user.passwordHash, user.fullName, user.phone, user.marketingOptIn],
      );
      return id;
    } catch (error) {
      if (isDuplicateError(error)) return null;
      throw error;
    }
  },

  /** Bỏ tài khoản vừa tạo mà không gửi được email xác minh, để người dùng đăng ký lại được. */
  async deleteUnverified(id: string): Promise<void> {
    await execute("DELETE FROM users WHERE id = ? AND email_verified_at IS NULL", [id]);
  },

  async markEmailVerified(id: string, db: Db = pool): Promise<void> {
    await execute("UPDATE users SET email_verified_at = COALESCE(email_verified_at, UTC_TIMESTAMP(3)) WHERE id = ?", [id], db);
  },

  /**
   * Tài khoản ứng với Google / Facebook: đã nối thì dùng lại; chưa nối mà trùng email thì nối vào tài khoản đó;
   * còn lại tạo mới. Trả về null nếu tài khoản đang bị khóa.
   */
  async findOrCreateByOAuth(profile: OAuthProfile): Promise<string | null> {
    return transaction(async (tx) => {
      const linked = await selectOne<{ id: string; locked_at: Date | null }>(
        "SELECT u.id, u.locked_at FROM oauth_accounts o JOIN users u ON u.id = o.user_id WHERE o.provider = ? AND o.provider_user_id = ?",
        [profile.provider, profile.providerUserId],
        tx,
      );
      if (linked) return linked.locked_at ? null : linked.id;

      const link = (userId: string) =>
        execute("INSERT INTO oauth_accounts (provider, provider_user_id, user_id) VALUES (?, ?, ?)", [profile.provider, profile.providerUserId, userId], tx);

      const existing = profile.email
        ? await selectOne<{ id: string; email_verified_at: Date | null; locked_at: Date | null }>(
            "SELECT id, email_verified_at, locked_at FROM users WHERE email = ? FOR UPDATE",
            [profile.email],
            tx,
          )
        : null;
      if (existing) {
        if (existing.locked_at) return null;
        if (!existing.email_verified_at) {
          // Có thể người khác đã đăng ký trước bằng email này: bỏ mật khẩu họ đặt, chỉ chủ email mới vào được.
          await execute("UPDATE users SET password_hash = NULL WHERE id = ?", [existing.id], tx);
          await execute("DELETE FROM sessions WHERE user_id = ?", [existing.id], tx);
          await this.markEmailVerified(existing.id, tx);
        }
        await link(existing.id);
        return existing.id;
      }

      const id = randomUUID();
      await execute(
        "INSERT INTO users (id, email, email_verified_at, full_name, sign_up_method) VALUES (?, ?, ?, ?, ?)",
        [id, profile.email, profile.email ? new Date() : null, profile.fullName?.slice(0, 150) || null, profile.provider],
        tx,
      );
      await link(id);
      return id;
    });
  },
};
