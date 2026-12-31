import { ROUTES } from "@/constants/routes";

// Lỗi khi mở link đăng nhập (OAuth Google / Facebook, link trong email) ở app/auth/callback và app/auth/confirm.
// Route chuyển về /login?error=<mã>; trang đăng nhập hiện câu tương ứng trong src/i18n (auth.callback).
// Chỉ truyền MÃ trên URL, không truyền câu chữ: ai cũng sửa được URL, không để người khác chèn nội dung vào trang.

export const AUTH_ERROR_PARAM = "error";

const AUTH_CALLBACK_ERRORS = [
  /** Link hết hạn hoặc đã dùng (Supabase trả error_code=otp_expired). */
  "expired",
  /** Link đặt lại mật khẩu không dùng được. */
  "reset",
  /** Người dùng hủy ở Google / Facebook, hoặc nhà cung cấp từ chối. */
  "oauth",
  /** Các trường hợp còn lại: thiếu mã, đổi mã lấy phiên thất bại (thường do mở link ở trình duyệt khác). */
  "link",
] as const;

export type AuthCallbackError = (typeof AUTH_CALLBACK_ERRORS)[number];

export function isAuthCallbackError(value: unknown): value is AuthCallbackError {
  return (AUTH_CALLBACK_ERRORS as readonly unknown[]).includes(value);
}

/** /login?error=<mã>, giữ lại `next` (nếu khác trang chủ) để đăng nhập xong vẫn về đúng chỗ. */
export function loginErrorPath(error: AuthCallbackError, next?: string): string {
  const params = new URLSearchParams({ [AUTH_ERROR_PARAM]: error });
  if (next && next !== ROUTES.home) params.set("next", next);
  return `${ROUTES.login}?${params.toString()}`;
}
