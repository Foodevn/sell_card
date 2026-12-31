import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";

// Chưa có trang tổng quan tài khoản: /account chuyển thẳng tới "Đơn của tôi".
export default function AccountPage() {
  redirect(ROUTES.accountOrders);
}
