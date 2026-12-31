import { usePathname } from "next/navigation";

import { LOCALES } from "@/i18n/config";

const LOCALE_PREFIX = new RegExp(`^/(?:${LOCALES.join("|")})(?=/|$)`);

/**
 * Đường dẫn như trên thanh địa chỉ ("/cards"). Dùng thay cho usePathname của Next: lúc dựng HTML ở server,
 * usePathname trả về đường dẫn nội bộ sau khi proxy thêm ngôn ngữ ("/vi/cards"), so với ROUTES sẽ sai
 * và HTML của server lệch với trình duyệt.
 */
export function usePublicPathname(): string {
  return usePathname().replace(LOCALE_PREFIX, "") || "/";
}
