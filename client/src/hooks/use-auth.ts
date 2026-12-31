import { useMemo } from "react";

import { API_ROUTES } from "@shared/constants/routes";
import type { Messages } from "@shared/i18n/types";
import { safeNextPath } from "@shared/lib/safe-next";
import { useRefresh } from "@/hooks/use-refresh";
import { useMessages } from "@/i18n/messages";
import { callApi } from "@/lib/api";

// Hành động tài khoản cho form đăng nhập / đăng ký / quên mật khẩu / đặt mật khẩu mới.
//
// Mỗi hàm trả { ok: true, message? } hoặc { ok: false, error } với câu theo ngôn ngữ đang xem; không ném lỗi ra form.
// Phiên nằm trong cookie httpOnly do server ghi. Đăng nhập xong thì đọc lại phiên: trang đăng nhập thấy đã có người dùng
// sẽ tự chuyển tới `next` (components/auth/signed-in-redirect.tsx).

/** `message`: câu báo thành công để form hiện (đã gửi email...). */
export type AuthResult = { ok: true; message?: string } | { ok: false; error: string };

/** Nội dung cho <FormNotice message tone />. */
export interface AuthNotice {
  message: string;
  tone: "error" | "success";
}

export function toAuthNotice(result: AuthResult): AuthNotice | null {
  if (!result.ok) return { message: result.error, tone: "error" };
  return result.message ? { message: result.message, tone: "success" } : null;
}

export interface SignUpInput {
  fullName: string;
  email: string;
  /** Số đã chuẩn hoá (normalizePhone); không bắt buộc. */
  phone?: string;
  password: string;
  /** Đồng ý nhận email khi mở bán set mới. */
  marketing: boolean;
}

interface AuthActions {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<AuthResult>;
  /** Trang /reset-password: đặt mật khẩu mới bằng mã trong link email, xong thì đăng nhập luôn. */
  resetPassword(token: string, password: string): Promise<AuthResult>;
}

/** `next` trên URL trang hiện tại; chỉ nhận đường dẫn nội bộ. */
const currentNext = () => safeNextPath(new URLSearchParams(window.location.search).get("next"));

function createAuthActions(text: Messages["auth"], refresh: () => Promise<void>): AuthActions {
  /** @param what Việc chưa làm được, vd. text.signInFailed; ghép trước lý do khi server không trả câu lỗi. */
  async function post(url: string, body: unknown, what: string, message: string, changesSession = false): Promise<AuthResult> {
    const result = await callApi(url, { method: "POST", body });
    if (!result.ok) {
      return { ok: false, error: result.error ?? (result.status === 0 ? text.because.network(what) : text.because.unknown(what)) };
    }
    if (changesSession) await refresh();
    return { ok: true, message };
  }

  return {
    signIn: (email, password) => post(API_ROUTES.login, { email, password, next: currentNext() }, text.signInFailed, text.signedIn, true),
    signUp: (input) => post(API_ROUTES.signup, { ...input, next: currentNext() }, text.signUpFailed, text.confirmEmail(input.email)),
    requestPasswordReset: (email) => post(API_ROUTES.forgotPassword, { email }, text.sendEmailFailed, text.resetSent(email)),
    resetPassword: (token, password) => post(API_ROUTES.resetPassword, { token, password }, text.changePasswordFailed, text.passwordChanged, true),
  };
}

export function useAuth(): AuthActions {
  const refresh = useRefresh();
  const { auth } = useMessages();
  return useMemo(() => createAuthActions(auth, refresh), [auth, refresh]);
}
