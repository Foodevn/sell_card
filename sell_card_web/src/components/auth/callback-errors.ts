import { ROUTES } from "@/constants/routes";

// Lỗi khi mở link đăng nhập (OAuth Google / Facebook, link trong email) ở app/auth/callback và app/auth/confirm.
// Route chuyển về /login?error=<mã>; trang đăng nhập hiện câu tương ứng.
// Chỉ truyền MÃ trên URL, không truyền câu chữ: ai cũng sửa được URL, không để người khác chèn nội dung vào trang.

export const AUTH_ERROR_PARAM = "error";

export const AUTH_CALLBACK_ERRORS = {
  /** Link hết hạn hoặc đã dùng (Supabase trả error_code=otp_expired). */
  expired: "Link đã hết hạn hoặc đã được dùng. Nếu bạn vừa xác minh email, hãy đăng nhập bằng email và mật khẩu.",
  /** Link đặt lại mật khẩu không dùng được. */
  reset:
    "Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn (mỗi link chỉ dùng được một lần, nên mở trên chính trình duyệt đã yêu cầu). Bấm “Quên mật khẩu?” để nhận link mới.",
  /** Người dùng hủy ở Google / Facebook, hoặc nhà cung cấp từ chối. */
  oauth: "Chưa đăng nhập được bằng Google / Facebook (bạn đã hủy hoặc tài khoản bị từ chối). Thử lại, hoặc đăng nhập bằng email.",
  /** Các trường hợp còn lại: thiếu mã, đổi mã lấy phiên thất bại (thường do mở link ở trình duyệt khác). */
  link: "Không đăng nhập được từ link này: link đã hết hạn, đã dùng, hoặc được mở ở trình duyệt khác. Nếu bạn vừa xác minh email, hãy đăng nhập bằng email và mật khẩu.",
  /** Tài khoản nhân viên / quản trị đăng nhập ở trang của khách (Google / Facebook, link trong email). */
  staff: "Đây là tài khoản quản trị nên không đăng nhập được ở cửa hàng. Đăng nhập ở trang quản trị, hoặc dùng tài khoản khách.",
} as const;

export type AuthCallbackError = keyof typeof AUTH_CALLBACK_ERRORS;

export function isAuthCallbackError(value: unknown): value is AuthCallbackError {
  return typeof value === "string" && Object.hasOwn(AUTH_CALLBACK_ERRORS, value);
}

/** /login?error=<mã>, giữ lại `next` (nếu khác trang chủ) để đăng nhập xong vẫn về đúng chỗ. */
export function loginErrorPath(error: AuthCallbackError, next?: string): string {
  const params = new URLSearchParams({ [AUTH_ERROR_PARAM]: error });
  if (next && next !== ROUTES.home) params.set("next", next);
  return `${ROUTES.login}?${params.toString()}`;
}
