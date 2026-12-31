import { ROUTES } from "@/constants/routes";

// Kiểm tra tham số `next` (đăng nhập xong đi đâu) trước khi chuyển hướng. Dùng ở cả trình duyệt
// (hooks/use-auth.ts) lẫn server (app/auth/*, trang đăng nhập), nên không import gì của server.

const BASE = "http://next.invalid";

/**
 * Chỉ nhận đường dẫn nội bộ: bắt đầu bằng "/" nhưng không phải "//" (trình duyệt hiểu là sang domain khác).
 * Phân tích bằng URL như trình duyệt để chặn cả "/\evil.com", "/\t/evil.com"... Không hợp lệ thì trả `fallback`.
 */
export function safeNextPath(value: unknown, fallback: string = ROUTES.home): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return fallback;
  // Ký tự điều khiển (tab, xuống dòng) bị trình duyệt bỏ đi: "/\t/evil.com" thành "//evil.com".
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return fallback;
    // Không quay về chính các route xử lý đăng nhập (tránh vòng lặp chuyển hướng).
    if (url.pathname.startsWith("/auth/")) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** Như safeNextPath nhưng chỉ nhận trang trong /admin (trừ chính trang đăng nhập), không thì về trang quản trị. */
export function adminNextPath(value: unknown): string {
  const path = safeNextPath(value, ROUTES.admin);
  const pathname = path.split(/[?#]/)[0];
  const isAdminPage = pathname === ROUTES.admin || pathname.startsWith(`${ROUTES.admin}/`);
  return isAdminPage && pathname !== ROUTES.adminLogin ? path : ROUTES.admin;
}
