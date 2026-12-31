import { ROUTES } from "@/constants/routes";

import { endSession } from "../_lib/end-session";
import { redirectTo } from "../_lib/redirect";

// POST /auth/signout (form trong menu tài khoản ở header cửa hàng): khách đăng xuất rồi về trang chủ.
// Trang quản trị có route riêng: ./admin/route.ts.
// Chỉ nhận POST: link GET có thể bị trình duyệt prefetch làm người dùng bị đăng xuất ngoài ý muốn.
// Cookie phiên là SameSite=Lax (mặc định @supabase/ssr) nên form POST từ trang web khác không kèm phiên.
// Form gửi kiểu thường (không qua router của Next) nên trang chủ được tải lại hoàn toàn, header và cache phía client
// không còn dữ liệu của phiên cũ.
export async function POST() {
  await endSession("shop");
  return redirectTo(ROUTES.home);
}
