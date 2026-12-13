import "server-only";

import { cache } from "react";

import { getCurrentProfile, type SessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Người đang xem trang, cho phần giao diện đổi theo phiên (header: AccountLink, AdminLink; trang đăng nhập).
 * - cache(): các component cùng render trong một request chỉ đọc phiên + profile một lần.
 * - Máy chưa có .env.local (chưa cấu hình Supabase): coi như chưa đăng nhập, header không làm hỏng mọi trang.
 * Đọc cookie: component gọi hàm này phải nằm trong <Suspense>.
 * Chỉ để HIỆN / ẨN giao diện. Kiểm tra quyền thật vẫn ở trang và Route Handler (requireStaff, assertStaff).
 */
export const getViewer = cache(async (): Promise<SessionProfile | null> => {
  if (!isSupabaseConfigured) return null;
  return getCurrentProfile();
});
