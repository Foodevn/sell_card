import { cookies } from "next/headers";

import { isSupabaseConfigured, SESSION_COOKIE_NAMES, type AuthScope } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Kết thúc phiên của một khu vực trên thiết bị này (chỉ gọi trong Route Handler). Phiên của khu vực kia giữ nguyên. */
export async function endSession(scope: AuthScope): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient(scope);
      // scope "local": chỉ đăng xuất thiết bị này (phiên trên máy khác vẫn giữ). Xóa phiên trên máy trước,
      // rồi mới gọi Supabase thu hồi refresh token, nên mất mạng vẫn đăng xuất được.
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Bỏ qua: vẫn xóa cookie bên dưới.
    }
  }

  // Chắc chắn không còn cookie phiên (kể cả các phần cookie bị chia nhỏ ".0", ".1" và code verifier còn sót).
  const cookieStore = await cookies();
  for (const { name } of cookieStore.getAll()) {
    if (name.startsWith(SESSION_COOKIE_NAMES[scope])) cookieStore.delete(name);
  }
}
