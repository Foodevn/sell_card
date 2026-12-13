// Supabase client cho dữ liệu công khai (danh mục), dùng trong hàm "use cache" ở repository.
// Không đọc cookie và không có phiên đăng nhập: luôn chạy với quyền anon (khóa publishable),
// nên RLS chỉ cho thấy hàng đang bán, và kết quả cache dùng chung được cho mọi người xem.
// Dữ liệu theo người dùng (đơn của tôi, profile) dùng lib/supabase/server.ts thay vì file này.

import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseConfig, getSupabaseServerUrl } from "./config";
import type { Database } from "./database.types";

export function createPublicClient() {
  return createClient<Database>(getSupabaseServerUrl(), getSupabaseConfig().publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
