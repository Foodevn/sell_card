import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useAdminMessages } from "#i18n";
import { OrderFilters } from "@/components/admin/order-filters";
import { OrderStatusTabs } from "@/components/admin/order-status-tabs";
import { OrderTable } from "@/components/admin/order-table";
import { Pagination } from "@/components/ui/pagination";
import { ROUTES } from "@/constants/routes";
import { getAdminMessages, getErrorMessages } from "@/i18n/server";
import { toUrlSearchParams } from "@/models/dto/card.dto";
import { parseListOrdersQuery } from "@/models/dto/order.dto";
import { orderService } from "@/services/order.service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getAdminMessages();
  return { title: t.admin.title(t.admin.orders.title) };
}

// Quản lý đơn: tab trạng thái, lọc, bảng, phân trang. searchParams là dữ liệu lúc request: đọc trong <Suspense>.
export default function AdminOrdersPage({ searchParams }: PageProps<"/[lang]/admin/orders">) {
  const t = useAdminMessages();
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">{t.admin.breadcrumb(t.admin.orders.title)}</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{t.admin.orders.title}</h1>
      </div>
      <Suspense fallback={<p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">{t.common.loadingOrder}</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Orders({ searchParams }: { searchParams: PageProps<"/[lang]/admin/orders">["searchParams"] }) {
  const t = await getAdminMessages();
  const params = toUrlSearchParams(await searchParams);
  const query = parseListOrdersQuery(params);
  const stats = await orderService.getStats();

  if (!query.ok) {
    return (
      <>
        <OrderStatusTabs stats={stats} />
        <div role="alert" className="px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.catalog.invalidFilter(query.error(await getErrorMessages()))}</p>
          <Link href={ROUTES.adminOrders} className="mt-3 inline-block underline underline-offset-2">
            {t.admin.clearFilters}
          </Link>
        </div>
      </>
    );
  }

  const { items, total, page, pageCount, limit } = await orderService.listOrders(query.data);
  const first = (page - 1) * limit + 1;

  return (
    <>
      <OrderStatusTabs stats={stats} status={query.data.status} />
      <OrderFilters params={params} />
      <h2 className="sr-only">{t.admin.orders.list}</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.admin.orders.empty}</p>
          <Link href={ROUTES.adminOrders} className="btn-secondary mt-1">
            {t.admin.orders.viewAll}
          </Link>
        </div>
      ) : (
        <>
          <OrderTable orders={items} />
          <Pagination basePath={ROUTES.adminOrders} params={params} page={page} pageCount={pageCount} />
          <p className="tabular px-4 py-4 font-mono text-xs text-mute sm:px-6">
            {t.admin.orders.showing(first, first + items.length - 1, total)}
          </p>
        </>
      )}
    </>
  );
}
