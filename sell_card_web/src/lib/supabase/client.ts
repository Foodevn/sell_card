// Supabase client cho Client Component (chạy trong trình duyệt), ví dụ hooks/use-auth.ts.
// Phiên đăng nhập lưu trong cookie để server đọc được; trong trình duyệt hàm luôn trả về cùng một client.

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./database.types";

import { getSupabaseConfig, SUPABASE_COOKIE_OPTIONS } from "./config";

export function createClient() {
  const { url, publishableKey } = getSupabaseConfig();
  return createBrowserClient<Database>(url, publishableKey, {
    cookieOptions: SUPABASE_COOKIE_OPTIONS,
  });
}
