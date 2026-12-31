// Supabase client cho Client Component (chạy trong trình duyệt), ví dụ hooks/use-auth.ts.
// Phiên đăng nhập lưu trong cookie để server đọc được. Mỗi khu vực (shop, admin) một client dùng lại nhiều lần.

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./database.types";

import { getSupabaseConfig, sessionCookieOptions, type AuthScope } from "./config";

const createScopedClient = (scope: AuthScope) => {
  const { url, publishableKey } = getSupabaseConfig();
  return createBrowserClient<Database>(url, publishableKey, {
    cookieOptions: sessionCookieOptions(scope),
    // Mặc định thư viện chỉ giữ MỘT client cho cả trình duyệt và bỏ qua cookieOptions của lần gọi sau: chuyển từ /login
    // sang /admin/login mà không tải lại trang thì phiên quản trị sẽ bị ghi vào cookie của shop. Tự giữ mỗi khu vực một client.
    isSingleton: false,
  });
};

const clients: Partial<Record<AuthScope, ReturnType<typeof createScopedClient>>> = {};

/** Chỉ gọi trong trình duyệt (hàm xử lý sự kiện, effect). */
export function createClient(scope: AuthScope = "shop") {
  return (clients[scope] ??= createScopedClient(scope));
}
