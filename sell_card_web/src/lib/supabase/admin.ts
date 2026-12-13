// Supabase client quyền cao nhất (khóa secret = service_role): bỏ qua RLS, gọi được auth.admin và các hàm
// place_order / change_order_status / set_payment_status.
//
// CHỈ dùng ở server, SAU KHI đã kiểm tra người gọi được phép làm việc đó
// (lib/auth/session.ts: assertStaff / assertAdmin cho thao tác quản trị).
// Không bao giờ đưa khóa này vào biến NEXT_PUBLIC_ hay gửi xuống trình duyệt.

import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseServerUrl } from "./config";
import type { Database } from "./database.types";

export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "Chưa cấu hình SUPABASE_SECRET_KEY (Supabase Dashboard > Project Settings > API Keys > Secret keys). " +
        "Thêm vào sell_card_web/.env.local rồi khởi động lại `npm run dev`.",
    );
  }
  return createClient<Database>(getSupabaseServerUrl(), secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
