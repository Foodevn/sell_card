import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";

// Chưa có trang tổng quan: /admin chuyển thẳng tới quản lý người dùng.
export default function AdminHomePage() {
  redirect(ROUTES.adminUsers);
}
