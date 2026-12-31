// Hành động tài khoản cho form đăng nhập / đăng ký / quên mật khẩu / đặt mật khẩu mới (Supabase Auth, chạy trong trình duyệt).
//
// Mỗi hàm trả { ok: true, message? } hoặc { ok: false, error } với câu theo ngôn ngữ đang xem; không ném lỗi ra form.
// Đăng nhập thành công (mật khẩu, OTP, đăng ký không cần xác minh email): tự chuyển tới `next` trên URL
// (chỉ đường dẫn nội bộ, xem components/auth/safe-next.ts) hoặc trang chủ, rồi refresh để header đọc lại phiên
// (layout không render lại khi chuyển trang phía client).
//
// Link quay về (OAuth, email xác minh, email đặt lại mật khẩu) đều qua /auth/callback?next=...
// Dùng origin của trang đang mở, không dùng NEXT_PUBLIC_SITE_URL: Supabase dùng PKCE, mã xác thực (code verifier)
// nằm trong cookie của origin đang mở; quay về origin khác (vd. localhost thay vì 192.168.x.x khi thử trên điện thoại)
// thì /auth/callback không đổi được mã lấy phiên. Origin này phải có trong Supabase > Authentication > URL Configuration.
//
// Trigger handle_new_user (sql/tcg_shop_schema.sql) chép options.data của signUp sang bảng `profiles`;
// `phone` trong options.data là số liên hệ giao hàng (dạng 0901234567), không phải số đăng nhập OTP.

import { isAuthError, isAuthWeakPasswordError } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { useMessages } from "#i18n";
import { safeNextPath } from "@/components/auth/safe-next";
import { ROUTES } from "@/constants/routes";
import type { Messages } from "@/i18n/types";
import { formatPhone } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { normalizePhone, OTP_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/validation";

/** `message`: câu báo thành công để form hiện (đã gửi mã, kiểm tra email...). */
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

export type OAuthProvider = "google" | "facebook";

const PROVIDER_LABELS: Record<OAuthProvider, string> = { google: "Google", facebook: "Facebook" };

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
  signInWithPassword(email: string, password: string): Promise<AuthResult>;
  sendPhoneOtp(phone: string): Promise<AuthResult>;
  verifyPhoneOtp(phone: string, code: string): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  signInWithProvider(provider: OAuthProvider): Promise<AuthResult>;
  sendPasswordReset(email: string): Promise<AuthResult>;
  /** Trang /reset-password: đặt mật khẩu mới cho người đang đăng nhập (phiên lấy từ link trong email). */
  updatePassword(password: string): Promise<AuthResult>;
  /**
   * Trang /reset-password: lấy phiên từ token trên phần # của URL (luồng implicit, khi email được gửi từ server
   * bằng khóa secret, ví dụ nhân viên bấm "Gửi email đặt lại mật khẩu"). Xóa token khỏi thanh địa chỉ.
   */
  recoverSessionFromUrl(): Promise<AuthResult>;
}

type Router = ReturnType<typeof useRouter>;
type Supabase = ReturnType<typeof createClient>;

// ---- Đường dẫn

/** `next` trên URL trang hiện tại; đọc lúc cần, không dùng useSearchParams (đỡ phải bọc form trong Suspense). */
function currentNext(): string {
  return safeNextPath(new URLSearchParams(window.location.search).get("next"));
}

function callbackUrl(next: string): string {
  return `${window.location.origin}${ROUTES.authCallback}?next=${encodeURIComponent(next)}`;
}

function goNext(router: Router) {
  router.replace(currentNext());
  router.refresh();
}

// ---- Số điện thoại

/** "0901234567" / "+84901234567" -> "+84901234567" (Supabase Auth cần số dạng E.164). */
function toE164(phone: string): string {
  const value = normalizePhone(phone);
  if (value.startsWith("+")) return value;
  if (value.startsWith("0")) return `+84${value.slice(1)}`;
  return `+${value}`;
}

/** "+84901234567" -> "0901234567" (dạng app và bảng profiles dùng). */
function toLocalPhone(phone: string): string {
  const value = normalizePhone(phone);
  return value.startsWith("+84") ? `0${value.slice(3)}` : value;
}

// ---- Dịch lỗi Supabase

type AuthText = Messages["auth"];

/** "For security purposes, you can only request this after 42 seconds." -> 42 */
function waitSeconds(message: string): number | null {
  const match = /(\d+)\s*seconds?/i.exec(message);
  return match ? Number(match[1]) : null;
}

/** @param what Việc chưa làm được, vd. text.signInFailed; ghép trước lý do. */
function translateError(error: unknown, what: string, text: AuthText): string {
  const { because, errors } = text;
  if (!isAuthError(error)) return because.network(what);

  if (isAuthWeakPasswordError(error) || error.code === "weak_password") {
    if (isAuthWeakPasswordError(error) && error.reasons.includes("pwned")) return errors.passwordLeaked;
    return errors.passwordWeak(PASSWORD_MIN_LENGTH);
  }

  const wait = waitSeconds(error.message);
  switch (error.code) {
    case "invalid_credentials":
      return errors.credentials;
    case "email_not_confirmed":
      return errors.emailUnconfirmed;
    case "phone_not_confirmed":
      return errors.phoneUnconfirmed;
    case "user_already_exists":
    case "email_exists":
      return errors.emailExists;
    case "phone_exists":
      return errors.phoneExists;
    case "same_password":
      return errors.samePassword;
    case "otp_expired":
      return errors.otpExpired;
    case "over_email_send_rate_limit":
      return wait ? errors.emailWait(wait) : errors.emailLimit;
    case "over_sms_send_rate_limit":
      return wait ? errors.smsWait(wait) : errors.smsLimit;
    case "over_request_rate_limit":
      return errors.tooMany;
    case "user_banned":
      return errors.banned;
    case "signup_disabled":
    case "email_provider_disabled":
      return errors.emailDisabled;
    case "phone_provider_disabled":
      return errors.phoneDisabled;
    case "provider_disabled":
      return errors.providerDisabled;
    case "sms_send_failed":
      return errors.smsFailed;
    case "email_address_invalid":
      return errors.emailInvalid;
    case "email_address_not_authorized":
      return errors.emailNotAllowed;
    case "validation_failed":
      return errors.invalid;
    case "captcha_failed":
      return errors.captcha;
    case "session_not_found":
    case "session_expired":
    case "refresh_token_not_found":
    case "refresh_token_already_used":
    case "reauthentication_needed":
      return errors.sessionExpired;
  }
  if (error.name === "AuthSessionMissingError") return errors.sessionExpired;
  if (error.status === 429) return errors.tooMany;
  if (error.name === "AuthRetryableFetchError" || error.status === 0) return because.network(what);
  return because.unknown(what);
}

type AuthAction = (supabase: Supabase) => Promise<AuthResult>;

/** Chạy một thao tác Supabase Auth: kiểm tra cấu hình, bắt lỗi mạng, dịch lỗi. */
async function runAction(what: string, text: AuthText, action: AuthAction): Promise<AuthResult> {
  if (!isSupabaseConfigured) return { ok: false, error: text.because.notConfigured(what) };
  try {
    return await action(createClient());
  } catch (error) {
    return { ok: false, error: translateError(error, what, text) };
  }
}

// ---- Lấy phiên từ phần # của URL (trang /reset-password)

/** Strict Mode chạy effect 2 lần: dùng chung một lần đọc khi đang chạy (token chỉ có trên URL một lần). */
let urlRecovery: Promise<AuthResult> | null = null;

function readSessionFromUrl(text: AuthText): Promise<AuthResult> {
  const invalid: AuthResult = { ok: false, error: text.errors.resetLinkInvalid };
  const params = new URLSearchParams(window.location.hash.slice(1));
  // Xóa token khỏi thanh địa chỉ (và lịch sử trình duyệt) ngay khi đọc.
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
  }
  if (params.get("error") || params.get("error_code")) return Promise.resolve(invalid);

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken || !refreshToken) return Promise.resolve(invalid);

  return runAction(text.linkFailed, text, async (supabase) => {
    const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    return error ? invalid : { ok: true };
  });
}

// ---- Các hành động

function createAuthActions(router: Router, text: AuthText): AuthActions {
  const run = (what: string, action: AuthAction) => runAction(what, text, action);
  const failed = (error: unknown, what: string): AuthResult => ({ ok: false, error: translateError(error, what, text) });

  return {
    signInWithPassword: (email, password) =>
      run(text.signInFailed, async (supabase) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return failed(error, text.signInFailed);
        goNext(router);
        return { ok: true, message: text.signedIn };
      }),

    sendPhoneOtp: (phone) =>
      run(text.sendCodeFailed, async (supabase) => {
        // Số chưa có tài khoản thì Supabase tạo tài khoản mới (đăng ký bằng số điện thoại).
        const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) });
        if (error) return failed(error, text.sendCodeFailed);
        return { ok: true, message: text.codeSent(OTP_LENGTH, formatPhone(toLocalPhone(phone))) };
      }),

    verifyPhoneOtp: (phone, code) =>
      run(text.signInFailed, async (supabase) => {
        const { error } = await supabase.auth.verifyOtp({ phone: toE164(phone), token: code, type: "sms" });
        if (error) return failed(error, text.signInFailed);
        goNext(router);
        return { ok: true, message: text.signedIn };
      }),

    signUp: (input) =>
      run(text.signUpFailed, async (supabase) => {
        const { data, error } = await supabase.auth.signUp({
          email: input.email,
          password: input.password,
          options: {
            emailRedirectTo: callbackUrl(currentNext()),
            data: {
              full_name: input.fullName,
              ...(input.phone && { phone: toLocalPhone(input.phone) }),
              marketing_opt_in: input.marketing,
            },
          },
        });
        if (error) return failed(error, text.signUpFailed);
        // Đang bật xác minh email: email đã đăng ký vẫn "thành công" nhưng không có identity nào.
        if (data.user && data.user.identities?.length === 0) return { ok: false, error: text.errors.emailExists };
        if (data.session) {
          // Project tắt xác minh email: đã đăng nhập luôn.
          goNext(router);
          return { ok: true, message: text.accountCreated };
        }
        return { ok: true, message: text.confirmEmail(input.email) };
      }),

    signInWithProvider: (provider) =>
      run(text.signInFailed, async (supabase) => {
        // Thành công thì trình duyệt chuyển sang trang của Google / Facebook, rồi quay về /auth/callback.
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: callbackUrl(currentNext()) },
        });
        if (error) return failed(error, text.signInFailed);
        return { ok: true, message: text.redirecting(PROVIDER_LABELS[provider]) };
      }),

    sendPasswordReset: (email) =>
      run(text.sendEmailFailed, async (supabase) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: callbackUrl(ROUTES.resetPassword),
        });
        if (error) return failed(error, text.sendEmailFailed);
        // Supabase không cho biết email có tài khoản hay không (tránh dò email): báo chung một câu.
        return { ok: true, message: text.resetSent(email) };
      }),

    updatePassword: (password) =>
      run(text.changePasswordFailed, async (supabase) => {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) return failed(error, text.changePasswordFailed);
        router.refresh();
        return { ok: true, message: text.passwordChanged };
      }),

    recoverSessionFromUrl: () => {
      urlRecovery ??= readSessionFromUrl(text).finally(() => {
        urlRecovery = null;
      });
      return urlRecovery;
    },
  };
}

export function useAuth(): AuthActions {
  const router = useRouter();
  const { auth } = useMessages();
  return useMemo(() => createAuthActions(router, auth), [router, auth]);
}
