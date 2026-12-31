import type { ReactNode } from "react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages, useMessages } from "@/i18n/messages";
import { MainLayout } from "@/layouts/main-layout";

// Các trang báo lỗi. Lỗi tải dữ liệu do lib/api.ts ném ra: 404, hoặc câu lỗi của server.

const isNotFound = (error: unknown) => isRouteErrorResponse(error) && error.status === 404;

function Message({ code, title, children }: { code?: string; title: string; children: ReactNode }) {
  return (
    <div className="viewfinder flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      {code && <p className="font-pixel text-6xl leading-none">{code}</p>}
      <h1 className="text-xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

/** Đường dẫn không khớp trang nào, hoặc sản phẩm không còn. */
export function NotFound() {
  const t = useMessages();
  useTitle(t.meta.pageNotFound);
  return (
    <Message code="404" title={t.notFound.title}>
      <p className="max-w-md text-mute">{t.notFound.text}</p>
      <Link to={ROUTES.cards} className="btn-primary mt-2">
        {t.common.viewAllProducts}
      </Link>
    </Message>
  );
}

/** 404 không có khung: người ngoài mở /admin, không cần biết ở đây có trang gì. */
export function StandaloneNotFound() {
  const t = useMessages();
  useTitle(t.meta.pageNotFound);
  return (
    <main className="flex flex-1 flex-col">
      <Message code="404" title={t.meta.pageNotFound}>
        <Link to={ROUTES.home} className="btn-primary mt-2">
          {t.common.home}
        </Link>
      </Message>
    </main>
  );
}

function LoadFailed({ error }: { error: unknown }) {
  const t = useMessages();
  useTitle(t.common.loadFailed);
  const reason = isRouteErrorResponse(error) && typeof error.data === "string" ? error.data : null;
  return (
    <Message title={t.common.loadFailed}>
      <p className="max-w-md text-mute">{reason ?? t.common.loadOffline}</p>
      <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-2">
        {t.common.retry}
      </button>
    </Message>
  );
}

/** Lỗi của một trang trong shop: hiện trong khung có header, footer. */
export function ShopError() {
  const error = useRouteError();
  return isNotFound(error) ? <NotFound /> : <LoadFailed error={error} />;
}

/** Lỗi ngoài mọi khung (vd. không tải được code của trang): tự dựng khung shop. */
export function RootError() {
  return (
    <MainLayout>
      <ShopError />
    </MainLayout>
  );
}

export function AdminError() {
  const t = useAdminMessages();
  const error = useRouteError();
  useTitle(isNotFound(error) ? t.meta.pageNotFound : t.common.loadFailed);
  if (!isNotFound(error)) return <LoadFailed error={error} />;
  return (
    <Message code="404" title={t.admin.notFound}>
      <Link to={ROUTES.adminOrders} className="btn-primary mt-2">
        {t.admin.backToOrders}
      </Link>
    </Message>
  );
}
