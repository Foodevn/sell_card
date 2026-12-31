import type { UserRole } from "@shared/constants/users";
import type { SessionUser } from "@shared/models/session.model";

import { execute, pool, selectOne, transaction, type Db } from "../db/pool";
import { hashToken, newToken, SESSION_LIFETIME_MS } from "../lib/tokens";
import { userRepository } from "./user.repository";

// Phiên đăng nhập và mã trong link email. Bên ngoài chỉ thấy mã gốc; database chỉ giữ mã băm.

const DAY_MS = 24 * 60 * 60 * 1000;
/** Còn ít hơn chừng này thì gia hạn, để người dùng thường xuyên không bị đăng xuất. */
const RENEW_BELOW_MS = 15 * DAY_MS;

const TOKEN_LIFETIME_MS = { verify_email: 3 * DAY_MS, reset_password: 60 * 60 * 1000 } as const;
type TokenPurpose = keyof typeof TOKEN_LIFETIME_MS;

export const sessionRepository = {
  /** Tạo phiên mới, trả về mã để ghi vào cookie. */
  async create(userId: string, db: Db = pool): Promise<string> {
    const token = newToken();
    await execute("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", [hashToken(token), userId, new Date(Date.now() + SESSION_LIFETIME_MS)], db);
    await execute("UPDATE users SET last_sign_in_at = UTC_TIMESTAMP(3) WHERE id = ?", [userId], db);
    return token;
  },

  /** Người đang đăng nhập; null nếu phiên hết hạn hoặc tài khoản bị khóa. renewed: vừa gia hạn, cần ghi lại cookie. */
  async find(token: string): Promise<{ user: SessionUser; renewed: boolean } | null> {
    const row = await selectOne<{ id: string; email: string | null; full_name: string | null; phone: string | null; role: UserRole; expires_at: Date }>(
      `SELECT u.id, u.email, u.full_name, u.phone, u.role, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP(3) AND u.locked_at IS NULL`,
      [hashToken(token)],
    );
    if (!row) return null;
    const renewed = row.expires_at.getTime() - Date.now() < RENEW_BELOW_MS;
    if (renewed) {
      await execute("UPDATE sessions SET expires_at = ? WHERE token_hash = ?", [new Date(Date.now() + SESSION_LIFETIME_MS), hashToken(token)]);
    }
    return { user: { id: row.id, email: row.email, fullName: row.full_name, phone: row.phone, role: row.role }, renewed };
  },

  async delete(token: string): Promise<void> {
    await execute("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  },
};

export const authTokenRepository = {
  async create(userId: string, purpose: TokenPurpose): Promise<string> {
    const token = newToken();
    const expiresAt = new Date(Date.now() + TOKEN_LIFETIME_MS[purpose]);
    await execute("INSERT INTO auth_tokens (token_hash, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)", [hashToken(token), userId, purpose, expiresAt]);
    return token;
  },

  /** Tài khoản của một link còn hạn; null nếu link sai, hết hạn, hoặc tài khoản bị khóa. */
  async findUser(token: string, purpose: TokenPurpose, db: Db = pool): Promise<{ id: string; email: string | null } | null> {
    return selectOne(
      `SELECT u.id, u.email FROM auth_tokens a JOIN users u ON u.id = a.user_id
       WHERE a.token_hash = ? AND a.purpose = ? AND a.expires_at > UTC_TIMESTAMP(3) AND u.locked_at IS NULL`,
      [hashToken(token), purpose],
      db,
    );
  },

  /**
   * Đặt mật khẩu mới bằng link trong email: link (và mọi link cũ) hết dùng được, mọi thiết bị khác bị đăng xuất,
   * email coi như đã xác minh vì người bấm link đọc được hộp thư. Trả về mã phiên mới; null nếu link không dùng được.
   */
  async resetPassword(token: string, passwordHash: string): Promise<string | null> {
    return transaction(async (tx) => {
      // Khóa mã trước: bấm lưu hai lần cùng lúc thì chỉ lần đầu dùng được.
      await selectOne("SELECT user_id FROM auth_tokens WHERE token_hash = ? FOR UPDATE", [hashToken(token)], tx);
      const user = await this.findUser(token, "reset_password", tx);
      if (!user) return null;
      await execute("DELETE FROM auth_tokens WHERE user_id = ? AND purpose = 'reset_password'", [user.id], tx);
      await execute("DELETE FROM sessions WHERE user_id = ?", [user.id], tx);
      await execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, user.id], tx);
      await userRepository.markEmailVerified(user.id, tx);
      return sessionRepository.create(user.id, tx);
    });
  },
};

/** Dọn phiên và link đã hết hạn. */
export async function deleteExpiredSessions(): Promise<void> {
  await execute("DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP(3)");
  await execute("DELETE FROM auth_tokens WHERE expires_at < UTC_TIMESTAMP(3)");
}
