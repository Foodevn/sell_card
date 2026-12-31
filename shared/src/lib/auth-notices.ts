import { ROUTES } from "@shared/constants/routes";

// Câu báo trên trang đăng nhập khi được chuyển về từ link trong email hoặc từ Google / Facebook.
// Server chuyển về /login?notice=<mã>; trang đăng nhập hiện câu tương ứng trong i18n (auth.callback).
// Chỉ truyền MÃ trên URL, không truyền câu chữ: ai cũng sửa được URL, không để người khác chèn nội dung vào trang.

export const AUTH_NOTICE_PARAM = "notice";

const AUTH_NOTICES = [
  /** Vừa xác minh email xong. */
  "verified",
  /** Người dùng hủy ở Google / Facebook, hoặc nhà cung cấp từ chối. */
  "oauth",
  /** Link xác minh email hết hạn hoặc sai. */
  "link",
] as const;

export type AuthNoticeCode = (typeof AUTH_NOTICES)[number];

export function isAuthNoticeCode(value: unknown): value is AuthNoticeCode {
  return (AUTH_NOTICES as readonly unknown[]).includes(value);
}

/** /login?notice=<mã>, giữ lại `next` (nếu khác trang chủ) để đăng nhập xong vẫn về đúng chỗ. */
export function loginNoticePath(notice: AuthNoticeCode, next?: string): string {
  const params = new URLSearchParams({ [AUTH_NOTICE_PARAM]: notice });
  if (next && next !== ROUTES.home) params.set("next", next);
  return `${ROUTES.login}?${params.toString()}`;
}
