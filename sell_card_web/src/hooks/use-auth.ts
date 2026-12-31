// Hành động tài khoản cho form đăng nhập / đăng ký / quên mật khẩu / đặt mật khẩu mới (Supabase Auth, chạy trong trình duyệt).
//
// Mỗi hàm trả { ok: true, message? } hoặc { ok: false, error } với câu tiếng Việt; không ném lỗi ra form.
// Đăng nhập thành công (mật khẩu, OTP, đăng ký không cần xác minh email): tự chuyển tới `next` trên URL
// (chỉ đường dẫn nội bộ, xem components/auth/safe-next.ts) hoặc trang chủ, rồi refresh để header đọc lại phiên
// (layout không render lại khi chuyển trang phía client).
//
// Khách (/login) và nhân viên (/admin/login) đăng nhập tách rời, mỗi bên một cookie phiên (AuthScope). Đăng nhập xong hỏi
// server (/auth/check) tài khoản có đúng khu vực không; sai thì server xóa phiên vừa tạo và form báo rõ.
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

import { AUTH_CALLBACK_ERRORS } from "@/components/auth/callback-errors";
import { adminNextPath, safeNextPath } from "@/components/auth/safe-next";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import type { SignInCheck } from "@/lib/auth/session";
import { formatPhone } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, type AuthScope } from "@/lib/supabase/config";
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
  signInWithPassword(email: string, password: string, scope: AuthScope): Promise<AuthResult>;
  sendPhoneOtp(phone: string): Promise<AuthResult>;
  verifyPhoneOtp(phone: string, code: string): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  signInWithProvider(provider: OAuthProvider): Promise<AuthResult>;
  sendPasswordReset(email: string): Promise<AuthResult>;
  /**
   * Trang /reset-password: đặt mật khẩu mới cho người đang đăng nhập (phiên lấy từ link trong email).
   * isStaff: tài khoản nhân viên, phiên vừa rồi đã kết thúc và cần đăng nhập lại ở trang quản trị.
   */
  updatePassword(password: string): Promise<AuthResult & { isStaff?: boolean }>;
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

function goNext(router: Router, scope: AuthScope = "shop") {
  router.replace(scope === "admin" ? adminNextPath(new URLSearchParams(window.location.search).get("next")) : currentNext());
  router.refresh();
}

// ---- Khu vực đăng nhập

const WRONG_AREA: Record<AuthScope, string> = {
  shop: AUTH_CALLBACK_ERRORS.staff,
  admin: "Tài khoản này không có quyền quản trị.",
};

async function checkSignIn(scope: AuthScope): Promise<SignInCheck> {
  const response = await fetch(ROUTES.authCheck, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scope }),
  });
  if (!response.ok) throw new Error(`${ROUTES.authCheck}: HTTP ${response.status}`);
  return ((await response.json()) as { result: SignInCheck }).result;
}

/** Vừa có phiên: đúng khu vực thì chuyển trang, không thì báo lỗi. */
async function enter(router: Router, scope: AuthScope): Promise<AuthResult> {
  const result = await checkSignIn(scope);
  if (result === "wrong-area") return { ok: false, error: WRONG_AREA[scope] };
  if (result === "none") {
    return { ok: false, error: `Chưa đọc được hồ sơ tài khoản. Thử lại sau ít phút; nếu vẫn lỗi, gọi hotline ${SITE.hotline}.` };
  }
  goNext(router, scope);
  return { ok: true, message: "Đã đăng nhập. Đang chuyển trang…" };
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

const EMAIL_EXISTS = "Email này đã có tài khoản. Đăng nhập, hoặc dùng “Quên mật khẩu” nếu không nhớ mật khẩu.";
const TOO_MANY = "Bạn thử quá nhiều lần. Đợi vài phút rồi thử lại.";
const NETWORK = "không kết nối được máy chủ đăng nhập. Kiểm tra mạng rồi thử lại.";
const SESSION_EXPIRED = "Phiên đăng nhập đã hết hạn. Đăng nhập lại (hoặc gửi lại link) rồi thử lại.";
const RESET_LINK_INVALID =
  "Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn (mỗi link chỉ dùng được một lần). Gửi lại link ở trang Quên mật khẩu.";

/** "For security purposes, you can only request this after 42 seconds." -> 42 */
function waitSeconds(message: string): number | null {
  const match = /(\d+)\s*seconds?/i.exec(message);
  return match ? Number(match[1]) : null;
}

function translateError(error: unknown, fallback: string): string {
  if (!isAuthError(error)) return `${fallback}: ${NETWORK}`;

  if (isAuthWeakPasswordError(error) || error.code === "weak_password") {
    if (isAuthWeakPasswordError(error) && error.reasons.includes("pwned")) {
      return "Mật khẩu này đã từng bị lộ trong các vụ rò rỉ dữ liệu. Chọn mật khẩu khác.";
    }
    return `Mật khẩu quá yếu: cần ít nhất ${PASSWORD_MIN_LENGTH} ký tự, nên có cả chữ hoa, chữ thường, số và ký hiệu.`;
  }

  const wait = waitSeconds(error.message);
  switch (error.code) {
    case "invalid_credentials":
      return "Email hoặc mật khẩu không đúng.";
    case "email_not_confirmed":
      return "Email chưa được xác minh. Mở link trong email xác nhận (kiểm tra cả hộp thư Spam) rồi đăng nhập lại.";
    case "phone_not_confirmed":
      return "Số điện thoại chưa được xác minh. Bấm “Gửi mã” để nhận mã OTP mới.";
    case "user_already_exists":
    case "email_exists":
      return EMAIL_EXISTS;
    case "phone_exists":
      return "Số điện thoại này đã có tài khoản. Đăng nhập bằng mã OTP.";
    case "same_password":
      return "Mật khẩu mới phải khác mật khẩu đang dùng.";
    case "otp_expired":
      return "Mã OTP không đúng hoặc đã hết hạn. Bấm “Gửi mã” để nhận mã mới.";
    case "over_email_send_rate_limit":
      return wait
        ? `Vừa gửi email cho địa chỉ này. Đợi ${wait} giây rồi thử lại.`
        : "Đã gửi quá nhiều email trong thời gian ngắn. Thử lại sau ít phút.";
    case "over_sms_send_rate_limit":
      return wait
        ? `Vừa gửi mã tới số này. Đợi ${wait} giây rồi bấm “Gửi mã” lại.`
        : "Đã gửi quá nhiều tin nhắn tới số này. Thử lại sau ít phút.";
    case "over_request_rate_limit":
      return TOO_MANY;
    case "user_banned":
      return `Tài khoản đang bị khóa. Liên hệ shop qua hotline ${SITE.hotline}.`;
    case "signup_disabled":
    case "email_provider_disabled":
      return "Shop đang tạm ngưng tạo tài khoản và đăng nhập bằng email. Thử cách khác hoặc gọi hotline.";
    case "phone_provider_disabled":
      return "Đăng nhập bằng số điện thoại chưa được bật. Dùng email, Google hoặc Facebook.";
    case "provider_disabled":
      return "Cách đăng nhập này chưa được shop bật. Dùng email hoặc số điện thoại.";
    case "sms_send_failed":
      return "Không gửi được SMS tới số này. Kiểm tra lại số hoặc thử lại sau.";
    case "email_address_invalid":
      return "Email này không nhận được thư. Kiểm tra lại địa chỉ email.";
    case "email_address_not_authorized":
      return "Máy chủ chưa được phép gửi email tới địa chỉ này (Supabase cần cấu hình SMTP riêng). Liên hệ shop.";
    case "validation_failed":
      return "Thông tin chưa đúng dạng. Kiểm tra lại email hoặc số điện thoại.";
    case "captcha_failed":
      return "Chưa qua bước kiểm tra chống spam. Tải lại trang rồi thử lại.";
    case "session_not_found":
    case "session_expired":
    case "refresh_token_not_found":
    case "refresh_token_already_used":
    case "reauthentication_needed":
      return SESSION_EXPIRED;
  }
  if (error.name === "AuthSessionMissingError") return SESSION_EXPIRED;
  if (error.status === 429) return TOO_MANY;
  if (error.name === "AuthRetryableFetchError" || error.status === 0) return `${fallback}: ${NETWORK}`;
  return `${fallback}. Thử lại sau ít phút; nếu vẫn lỗi, gọi hotline ${SITE.hotline}.`;
}

/** Chạy một thao tác Supabase Auth: kiểm tra cấu hình, bắt lỗi mạng, dịch lỗi. */
async function run<T extends AuthResult>(
  fallback: string,
  action: (supabase: Supabase) => Promise<T>,
  scope: AuthScope = "shop",
): Promise<T | AuthResult> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      error: `${fallback}: web chưa cấu hình Supabase (thiếu NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY trong .env.local). Thông tin bạn nhập vẫn được giữ trên form.`,
    };
  }
  try {
    return await action(createClient(scope));
  } catch (error) {
    return { ok: false, error: translateError(error, fallback) };
  }
}

function failed(error: unknown, fallback: string): AuthResult {
  return { ok: false, error: translateError(error, fallback) };
}

// ---- Lấy phiên từ phần # của URL (trang /reset-password)

/** Strict Mode chạy effect 2 lần: dùng chung một lần đọc khi đang chạy (token chỉ có trên URL một lần). */
let urlRecovery: Promise<AuthResult> | null = null;

function readSessionFromUrl(): Promise<AuthResult> {
  const params = new URLSearchParams(window.location.hash.slice(1));
  // Xóa token khỏi thanh địa chỉ (và lịch sử trình duyệt) ngay khi đọc.
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
  }
  if (params.get("error") || params.get("error_code")) return Promise.resolve({ ok: false, error: RESET_LINK_INVALID });

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken || !refreshToken) return Promise.resolve({ ok: false, error: RESET_LINK_INVALID });

  return run("Chưa xác nhận được link", async (supabase) => {
    const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    return error ? { ok: false, error: RESET_LINK_INVALID } : { ok: true };
  });
}

// ---- Các hành động

function createAuthActions(router: Router): AuthActions {
  return {
    signInWithPassword: (email, password, scope) =>
      run(
        "Chưa đăng nhập được",
        async (supabase) => {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          return error ? failed(error, "Chưa đăng nhập được") : enter(router, scope);
        },
        scope,
      ),

    sendPhoneOtp: (phone) =>
      run("Chưa gửi được mã", async (supabase) => {
        // Số chưa có tài khoản thì Supabase tạo tài khoản mới (đăng ký bằng số điện thoại).
        const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) });
        if (error) return failed(error, "Chưa gửi được mã");
        return {
          ok: true,
          message: `Đã gửi mã ${OTP_LENGTH} chữ số tới ${formatPhone(toLocalPhone(phone))}. Nhập mã vào ô bên dưới.`,
        };
      }),

    verifyPhoneOtp: (phone, code) =>
      run("Chưa đăng nhập được", async (supabase) => {
        const { error } = await supabase.auth.verifyOtp({ phone: toE164(phone), token: code, type: "sms" });
        return error ? failed(error, "Chưa đăng nhập được") : enter(router, "shop");
      }),

    signUp: (input) =>
      run("Chưa tạo được tài khoản", async (supabase) => {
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
        if (error) return failed(error, "Chưa tạo được tài khoản");
        // Đang bật xác minh email: email đã đăng ký vẫn "thành công" nhưng không có identity nào.
        if (data.user && data.user.identities?.length === 0) return { ok: false, error: EMAIL_EXISTS };
        if (data.session) {
          // Project tắt xác minh email: đã đăng nhập luôn.
          goNext(router);
          return { ok: true, message: "Đã tạo tài khoản. Đang chuyển trang…" };
        }
        return {
          ok: true,
          message: `Đã tạo tài khoản. Mở email gửi tới ${input.email} (kiểm tra cả hộp thư Spam) và bấm link xác nhận để kích hoạt, nên mở trên chính trình duyệt này.`,
        };
      }),

    signInWithProvider: (provider) =>
      run("Chưa đăng nhập được", async (supabase) => {
        // Thành công thì trình duyệt chuyển sang trang của Google / Facebook, rồi quay về /auth/callback.
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: callbackUrl(currentNext()) },
        });
        if (error) return failed(error, "Chưa đăng nhập được");
        return { ok: true, message: `Đang chuyển tới ${PROVIDER_LABELS[provider]}…` };
      }),

    sendPasswordReset: (email) =>
      run("Chưa gửi được email", async (supabase) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: callbackUrl(ROUTES.resetPassword),
        });
        if (error) return failed(error, "Chưa gửi được email");
        // Supabase không cho biết email có tài khoản hay không (tránh dò email): báo chung một câu.
        return {
          ok: true,
          message: `Nếu ${email} đã đăng ký, shop vừa gửi link đặt lại mật khẩu tới email này. Link chỉ dùng được một lần, nên mở trên chính trình duyệt này.`,
        };
      }),

    updatePassword: (password) =>
      run("Chưa đổi được mật khẩu", async (supabase) => {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) return failed(error, "Chưa đổi được mật khẩu");
        // Đã đổi xong: hỏi không được khu vực thì vẫn báo thành công.
        const area = await checkSignIn("shop").catch(() => "ok");
        if (area === "wrong-area") {
          // Không refresh: phiên đã hết, trang sẽ tưởng link hỏng.
          return { ok: true, message: "Đã đặt mật khẩu mới. Đăng nhập trang quản trị bằng mật khẩu này.", isStaff: true };
        }
        router.refresh();
        return { ok: true, message: "Đã đặt mật khẩu mới. Lần sau đăng nhập bằng mật khẩu này." };
      }),

    recoverSessionFromUrl: () => {
      urlRecovery ??= readSessionFromUrl().finally(() => {
        urlRecovery = null;
      });
      return urlRecovery;
    },
  };
}

export function useAuth(): AuthActions {
  const router = useRouter();
  return useMemo(() => createAuthActions(router), [router]);
}
