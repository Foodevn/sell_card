import type { Metadata } from "next";

import { AdminLayout } from "@/layouts/admin-layout";

// Các trang trong route group (admin) dùng AdminLayout. "(admin)" không xuất hiện trên URL: trang ở /admin/...
// Trang quản trị không cho máy tìm kiếm lập chỉ mục.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminGroupLayout({ children }: LayoutProps<"/[lang]">) {
  return <AdminLayout>{children}</AdminLayout>;
}
