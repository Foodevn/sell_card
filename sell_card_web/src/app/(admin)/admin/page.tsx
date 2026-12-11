import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";

// Chưa có trang tổng quan: /admin chuyển thẳng tới quản lý đơn hàng (việc shop làm hằng ngày).
export default function AdminHomePage() {
  redirect(ROUTES.adminOrders);
}
