import bcrypt from "bcryptjs";

import { ROUTES } from "@shared/constants/routes";
import type { Locale } from "@shared/i18n/config";
import type { ErrorText } from "@shared/i18n/types";
import type { LoginDto, SignUpDto } from "@shared/models/dto/auth.dto";

import { config } from "../config";
import { resetPasswordEmail, verifyEmail } from "../lib/emails";
import { sendMail } from "../lib/mailer";
import { hashToken } from "../lib/tokens";
import { hitRateLimit } from "../repositories/rate-limit.repository";
import { authTokenRepository, sessionRepository } from "../repositories/session.repository";
import { userRepository } from "../repositories/user.repository";

// Đăng ký, đăng nhập, xác minh email, quên mật khẩu. Đăng nhập Google / Facebook ở oauth.service.ts.
//
// Số lần thử được giới hạn theo người dùng mạng (`client`, xem lib/client-key.ts) và theo email.

const BCRYPT_ROUNDS = 12;
const HOUR = 60 * 60;

/** So với mã băm này khi email không có tài khoản, để thời gian trả lời không cho biết email nào đã đăng ký. */
const DUMMY_HASH = bcrypt.hashSync("no-such-account", BCRYPT_ROUNDS);

export type AuthResult<T> = { ok: true; data: T } | { ok: false; status: 400 | 401 | 403 | 409 | 429 | 502; error: ErrorText };

const fail = (status: Extract<AuthResult<never>, { ok: false }>["status"], error: ErrorText) => ({ ok: false, status, error }) as const;
const TOO_MANY = fail(429, (t) => t.auth.tooMany);
const RESET_LINK_INVALID = fail(400, (t) => t.auth.resetLinkInvalid);

/** Khóa đếm theo email: băm để bảng rate_limits không chứa email. */
const emailKey = (email: string) => hashToken(email).slice(0, 32);

const link = (path: string, params: Record<string, string>) => `${config.siteUrl}${path}?${new URLSearchParams(params)}`;

/** Mỗi email tối đa 1 thư / phút và 5 thư / giờ. */
async function allowEmail(email: string): Promise<boolean> {
  const key = `mail:${emailKey(email)}`;
  return (await hitRateLimit(key, 1, 60)) && (await hitRateLimit(key, 5, HOUR));
}

async function emailVerification(user: { id: string; email: string }, locale: Locale, next: string): Promise<void> {
  const token = await authTokenRepository.create(user.id, "verify_email");
  await sendMail(verifyEmail(user.email, locale, link(ROUTES.authConfirm, { token, ...(next !== ROUTES.home && { next }) })));
}

export const authService = {
  /** Tạo tài khoản rồi gửi email xác minh. Chưa xác minh thì chưa đăng nhập được. */
  async signUp(input: SignUpDto, client: string | null, locale: Locale): Promise<AuthResult<null>> {
    if (client && !(await hitRateLimit(`signup:${client}`, 10, HOUR))) return TOO_MANY;

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const id = await userRepository.createWithEmail({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      phone: input.phone,
      marketingOptIn: input.marketing,
    });
    if (!id) return fail(409, (t) => t.auth.emailExists);

    try {
      await emailVerification({ id, email: input.email }, locale, input.next);
    } catch (error) {
      console.error("[auth] không gửi được email xác minh:", error);
      await userRepository.deleteUnverified(id);
      return fail(502, (t) => t.auth.emailFailed);
    }
    return { ok: true, data: null };
  },

  /** Trả về mã phiên để ghi cookie. */
  async signIn({ email, password, next }: LoginDto, client: string | null, locale: Locale): Promise<AuthResult<string>> {
    if (client) {
      const allowed =
        (await hitRateLimit(`login:${client}`, 50, 600)) && (await hitRateLimit(`login:${client}:${emailKey(email)}`, 10, 600));
      if (!allowed) return TOO_MANY;
    }

    const user = await userRepository.findCredentials(email);
    const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user?.passwordHash || !matches) return fail(401, (t) => t.auth.credentials);

    // Từ đây người gọi đã chứng minh biết mật khẩu nên nói rõ lý do được.
    if (user.locked) return fail(403, (t) => t.auth.banned);
    if (!user.emailVerified) {
      if (await allowEmail(email)) {
        await emailVerification({ id: user.id, email }, locale, next).catch((error) => console.error("[auth] không gửi lại được email xác minh:", error));
      }
      return fail(403, (t) => t.auth.emailUnconfirmed);
    }
    return { ok: true, data: await sessionRepository.create(user.id) };
  },

  /** Đăng xuất thiết bị này; phiên trên máy khác vẫn giữ. */
  signOut: (session: string) => sessionRepository.delete(session),

  /** Link trong email xác minh. Bấm lại lần nữa vẫn được (phần mềm quét thư hay mở link trước người dùng). */
  async confirmEmail(token: string): Promise<boolean> {
    const user = await authTokenRepository.findUser(token, "verify_email");
    if (user) await userRepository.markEmailVerified(user.id);
    return user !== null;
  },

  /**
   * Quên mật khẩu. Kết quả giống nhau dù email có tài khoản hay không (tránh dò email), nên thư gửi ở nền
   * và lỗi chỉ ghi log.
   */
  async requestPasswordReset(email: string, client: string | null, locale: Locale): Promise<AuthResult<null>> {
    if (client && !(await hitRateLimit(`forgot:${client}`, 10, HOUR))) return TOO_MANY;
    void (async () => {
      const user = await userRepository.findCredentials(email);
      if (user && !user.locked) await this.emailPasswordReset({ id: user.id, email }, locale);
    })().catch((error) => console.error("[auth] không gửi được email đặt lại mật khẩu:", error));
    return { ok: true, data: null };
  },

  /** false nếu vừa gửi cho email này. Lỗi gửi thư thì ném ra. */
  async emailPasswordReset(user: { id: string; email: string }, locale: Locale): Promise<boolean> {
    if (!(await allowEmail(user.email))) return false;
    const token = await authTokenRepository.create(user.id, "reset_password");
    await sendMail(resetPasswordEmail(user.email, locale, link(ROUTES.resetPassword, { token })));
    return true;
  },

  async checkResetToken(token: string): Promise<AuthResult<{ email: string | null }>> {
    const user = await authTokenRepository.findUser(token, "reset_password");
    return user ? { ok: true, data: { email: user.email } } : RESET_LINK_INVALID;
  },

  /** Đặt mật khẩu mới rồi đăng nhập luôn: trả về mã phiên để ghi cookie. */
  async resetPassword(token: string, password: string): Promise<AuthResult<string>> {
    // Kiểm tra trước để link sai không tốn công băm mật khẩu; kiểm tra lại trong giao dịch lúc ghi.
    if (!(await authTokenRepository.findUser(token, "reset_password"))) return RESET_LINK_INVALID;
    const session = await authTokenRepository.resetPassword(token, await bcrypt.hash(password, BCRYPT_ROUNDS));
    return session ? { ok: true, data: session } : RESET_LINK_INVALID;
  },
};
