import { createBrowserRouter, Outlet, redirect, ScrollRestoration } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { revalidateSession, ROOT_ROUTE_ID, sessionLoader } from "@/hooks/use-session";
import { useMessages } from "@/i18n/messages";
import { MainLayout } from "@/layouts/main-layout";
import * as cardDetail from "@/pages/card-detail";
import * as cart from "@/pages/cart";
import * as catalog from "@/pages/catalog";
import { AdminError, NotFound, RootError, ShopError } from "@/pages/errors";
import * as home from "@/pages/home";

// Mọi trang của web. Mỗi file trong pages/ xuất `Component` và (nếu cần dữ liệu) `loader`: router gọi loader trước khi
// chuyển trang, xong mới hiện trang mới. Trang ít mở hoặc của nhân viên thì tải code khi cần (lazy).
// Thêm trang mới thì thêm cả đường dẫn vào KNOWN_PATHS trong server/src/web.ts (tiêu đề và mã 404 cho máy tìm kiếm).

function Root() {
  return (
    <>
      <NavigationProgress />
      <Outlet />
      <ScrollRestoration />
    </>
  );
}

function ShopLayout() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

/** Lần đầu mở web, trong lúc chờ dữ liệu của trang. */
function FirstLoad() {
  const t = useMessages();
  return <p className="px-4 py-10 font-mono text-sm text-mute sm:px-6">{t.common.loading}</p>;
}

export const router = createBrowserRouter([
  {
    id: ROOT_ROUTE_ID,
    loader: sessionLoader,
    shouldRevalidate: revalidateSession,
    Component: Root,
    ErrorBoundary: RootError,
    HydrateFallback: FirstLoad,
    children: [
      {
        Component: ShopLayout,
        children: [
          {
            ErrorBoundary: ShopError,
            children: [
              { path: "/", ...home },
              { path: "cards", ...catalog },
              { path: "cards/:id", ...cardDetail },
              { path: "cart", ...cart },
              { path: "checkout", lazy: () => import("@/pages/checkout") },
              { path: "checkout/success", lazy: () => import("@/pages/checkout-success") },
              { path: "orders", lazy: () => import("@/pages/order-lookup") },
              { path: "account", loader: () => redirect(ROUTES.accountOrders) },
              { path: "account/orders", lazy: () => import("@/pages/account-orders") },
              { path: "login", lazy: () => import("@/pages/login") },
              { path: "signup", lazy: () => import("@/pages/signup") },
              { path: "forgot-password", lazy: () => import("@/pages/forgot-password") },
              { path: "reset-password", lazy: () => import("@/pages/reset-password") },
              { path: "*", Component: NotFound },
            ],
          },
        ],
      },
      {
        path: "admin",
        lazy: () => import("@/layouts/admin-layout"),
        children: [
          {
            ErrorBoundary: AdminError,
            children: [
              // Chưa có trang tổng quan: /admin chuyển thẳng tới quản lý đơn hàng (việc shop làm hằng ngày).
              { index: true, loader: () => redirect(ROUTES.adminOrders) },
              { path: "orders", lazy: () => import("@/pages/admin/orders") },
              { path: "orders/:code", lazy: () => import("@/pages/admin/order-detail") },
              { path: "orders/:code/packing-slip", lazy: () => import("@/pages/admin/packing-slip") },
              { path: "products", lazy: () => import("@/pages/admin/products") },
              { path: "products/new", lazy: () => import("@/pages/admin/product-new") },
              { path: "products/:id", lazy: () => import("@/pages/admin/product-detail") },
              { path: "users", lazy: () => import("@/pages/admin/users") },
              { path: "users/:id", lazy: () => import("@/pages/admin/user-detail") },
            ],
          },
        ],
      },
    ],
  },
]);
