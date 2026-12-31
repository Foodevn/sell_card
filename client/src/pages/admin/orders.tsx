import { Link, type LoaderFunctionArgs, useLoaderData, useSearchParams } from "react-router";

import { ORDER_PARAMS, type OrderStatus } from "@shared/constants/orders";
import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import type { OrderPageDto, OrderStatsDto } from "@shared/models/dto/order.dto";
import { OrderFilters } from "@/components/admin/order-filters";
import { OrderStatusTabs } from "@/components/admin/order-status-tabs";
import { OrderTable } from "@/components/admin/order-table";
import { Pagination } from "@/components/ui/pagination";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages } from "@/i18n/messages";
import { loadList } from "@/lib/api";

export const loader = ({ request }: LoaderFunctionArgs) => loadList<OrderPageDto, OrderStatsDto>(request, API_ROUTES.adminOrders);

// Quản lý đơn: tab trạng thái, lọc, bảng, phân trang.
export function Component() {
  const t = useAdminMessages();
  const data = useLoaderData<typeof loader>();
  useTitle(t.admin.title(t.admin.orders.title));
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">{t.admin.breadcrumb(t.admin.orders.title)}</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{t.admin.orders.title}</h1>
      </div>
      <Orders {...data} />
    </>
  );
}

function Orders({ stats, page: result, error }: Awaited<ReturnType<typeof loader>>) {
  const t = useAdminMessages();
  const [params] = useSearchParams();

  if (!result) {
    return (
      <>
        <OrderStatusTabs stats={stats} />
        <div role="alert" className="px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.catalog.invalidFilter(error ?? "")}</p>
          <Link to={ROUTES.adminOrders} className="mt-3 inline-block underline underline-offset-2">
            {t.admin.clearFilters}
          </Link>
        </div>
      </>
    );
  }

  const { items, total, page, pageCount, limit } = result;
  const first = (page - 1) * limit + 1;

  return (
    <>
      <OrderStatusTabs stats={stats} status={(params.get(ORDER_PARAMS.status) || undefined) as OrderStatus | undefined} />
      <OrderFilters params={params} />
      <h2 className="sr-only">{t.admin.orders.list}</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.admin.orders.empty}</p>
          <Link to={ROUTES.adminOrders} className="btn-secondary mt-1">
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
