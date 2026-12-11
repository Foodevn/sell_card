// Cấu hình kết nối Supabase dùng chung cho client trình duyệt, server và proxy.
// Giá trị đọc từ sell_card_web/.env.local (mẫu: .env.example).
//
// Phải viết đúng `process.env.NEXT_PUBLIC_...` (không destructure, không dùng biến làm key)
// để Next.js thay giá trị vào bundle của trình duyệt lúc build.

import type { CookieOptionsWithName } from "@supabase/ssr";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** false khi máy chưa có .env.local: web vẫn chạy bằng dữ liệu mẫu, chỉ phần cần Supabase không dùng được. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export function getSupabaseConfig(): { url: string; publishableKey: string } {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error(
      "Chưa cấu hình Supabase: thiếu NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
        "Copy sell_card_web/.env.example thành .env.local, điền giá trị rồi khởi động lại `npm run dev`.",
    );
  }
  return { url: SUPABASE_URL, publishableKey: SUPABASE_PUBLISHABLE_KEY };
}

/**
 * URL mà code chạy trên server (Server Component, Route Handler, Server Function, proxy) dùng để gọi Supabase.
 * Có SUPABASE_INTERNAL_URL (Next trong Docker + Supabase CLI trên máy host, xem compose.yaml) thì dùng nó,
 * không thì dùng chung URL với trình duyệt.
 */
export function getSupabaseServerUrl(): string {
  return process.env.SUPABASE_INTERNAL_URL || getSupabaseConfig().url;
}

/**
 * Tên cookie phiên đăng nhập cố định cho cả client và server.
 * Mặc định @supabase/ssr đặt tên theo hostname của URL; trình duyệt và server có thể gọi Supabase
 * qua hai URL khác nhau (SUPABASE_INTERNAL_URL) nên tên sẽ lệch và server không thấy người dùng đã đăng nhập.
 */
export const SUPABASE_COOKIE_OPTIONS: CookieOptionsWithName = {
  name: "sb-sell-card-auth-token",
};
