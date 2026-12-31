import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { callApi } from "@/lib/api";

/** Đăng xuất thiết bị này rồi tải lại trang chủ, để không còn dữ liệu nào của phiên cũ trong bộ nhớ. */
export async function signOut(): Promise<void> {
  await callApi(API_ROUTES.logout, { method: "POST" });
  window.location.assign(ROUTES.home);
}
