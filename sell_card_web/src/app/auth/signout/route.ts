import { cookies } from "next/headers";

import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured, SUPABASE_COOKIE_OPTIONS } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

import { redirectTo } from "../_lib/redirect";

// POST /auth/signout (form trong menu tài khoản ở header và header quản trị): đăng xuất rồi về trang chủ.
// Chỉ nhận POST: link GET có thể bị trình duyệt prefetch làm người dùng bị đăng xuất ngoài ý muốn.
// Cookie phiên là SameSite=Lax (mặc định @supabase/ssr) nên form POST từ trang web khác không kèm phiên.
// Form gửi kiểu thường (không qua router của Next) nên trang chủ được tải lại hoàn toàn, header và cache phía client
// không còn dữ liệu của phiên cũ.
export async function POST() {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      // scope "local": chỉ đăng xuất thiết bị này (phiên trên máy khác vẫn giữ). Xóa phiên trên máy trước,
      // rồi mới gọi Supabase thu hồi refresh token, nên mất mạng vẫn đăng xuất được.
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Bỏ qua: vẫn xóa cookie bên dưới.
    }
  }

  // Chắc chắn không còn cookie phiên (kể cả các phần cookie bị chia nhỏ ".0", ".1" và code verifier còn sót).
  const cookieStore = await cookies();
  const prefix = SUPABASE_COOKIE_OPTIONS.name ?? "sb-";
  for (const { name } of cookieStore.getAll()) {
    if (name.startsWith(prefix)) cookieStore.delete(name);
  }

  return redirectTo(ROUTES.home);
}
