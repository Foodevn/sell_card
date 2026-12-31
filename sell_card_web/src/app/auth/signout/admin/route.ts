import { ROUTES } from "@/constants/routes";

import { endSession } from "../../_lib/end-session";
import { redirectTo } from "../../_lib/redirect";

// POST /auth/signout/admin (form ở header quản trị): nhân viên đăng xuất rồi về trang đăng nhập quản trị.
// Phiên khách trên cùng trình duyệt giữ nguyên.
export async function POST() {
  await endSession("admin");
  return redirectTo(ROUTES.adminLogin);
}
