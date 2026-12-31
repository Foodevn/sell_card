// Ngôn ngữ của web. Dùng được ở mọi nơi (proxy, server, trình duyệt), nên file này không import gì.

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Khách vào lần đầu luôn thấy tiếng Việt, không đoán theo ngôn ngữ của trình duyệt. */
export const DEFAULT_LOCALE: Locale = "vi";

/** Cookie nhớ ngôn ngữ khách chọn. Proxy đọc cookie này để mở đúng bản của trang (src/proxy.ts). */
export const LOCALE_COOKIE = "lang";

export function isLocale(value: string | undefined): value is Locale {
  return (LOCALES as readonly (string | undefined)[]).includes(value);
}

/** Giá trị cookie -> ngôn ngữ; không có hoặc không hợp lệ thì dùng mặc định. */
export function toLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
