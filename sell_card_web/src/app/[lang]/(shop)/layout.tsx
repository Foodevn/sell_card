import { MainLayout } from "@/layouts/main-layout";

// Các trang trong route group (shop) dùng chung MainLayout. "(shop)" không xuất hiện trên URL.
export default function ShopLayout({ children }: LayoutProps<"/[lang]">) {
  return <MainLayout>{children}</MainLayout>;
}
