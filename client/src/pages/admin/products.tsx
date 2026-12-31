import { Link, type LoaderFunctionArgs, useLoaderData, useSearchParams } from "react-router";

import { PRODUCT_PARAMS, type ProductState } from "@shared/constants/admin-products";
import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import type { ProductPageDto, ProductStatsDto } from "@shared/models/dto/product.dto";
import { ProductFilters } from "@/components/admin/product-filters";
import { ProductStateTabs } from "@/components/admin/product-state-tabs";
import { ProductTable } from "@/components/admin/product-table";
import { Pagination } from "@/components/ui/pagination";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages } from "@/i18n/messages";
import { loadList } from "@/lib/api";

export const loader = ({ request }: LoaderFunctionArgs) => loadList<ProductPageDto, ProductStatsDto>(request, API_ROUTES.adminProducts);

// Quản lý sản phẩm: lọc nhanh theo tồn kho, tìm kiếm, bảng, phân trang.
export function Component() {
  const t = useAdminMessages();
  const data = useLoaderData<typeof loader>();
  useTitle(t.admin.title(t.admin.products.title));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-rule px-4 py-5 sm:px-6">
        <div>
          <p className="font-mono text-xs text-mute">{t.admin.breadcrumb(t.admin.products.title)}</p>
          <h1 className="mt-1 text-2xl leading-tight font-bold">{t.admin.products.title}</h1>
        </div>
        <Link to={ROUTES.adminProductNew} className="btn-primary min-h-11">
          {t.admin.products.add}
        </Link>
      </div>
      <Products {...data} />
    </>
  );
}

function Products({ stats, page: result, error }: Awaited<ReturnType<typeof loader>>) {
  const t = useAdminMessages();
  const [params] = useSearchParams();

  if (!result) {
    return (
      <>
        <ProductStateTabs stats={stats} />
        <div role="alert" className="px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.catalog.invalidFilter(error ?? "")}</p>
          <Link to={ROUTES.adminProducts} className="mt-3 inline-block underline underline-offset-2">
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
      <ProductStateTabs stats={stats} state={(params.get(PRODUCT_PARAMS.state) || undefined) as ProductState | undefined} />
      <ProductFilters params={params} />
      <h2 className="sr-only">{t.admin.products.list}</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{stats.total === 0 ? t.admin.products.none : t.admin.products.empty}</p>
          {stats.total > 0 && (
            <Link to={ROUTES.adminProducts} className="btn-secondary mt-1">
              {t.admin.clearFilters}
            </Link>
          )}
        </div>
      ) : (
        <>
          <ProductTable products={items} />
          <Pagination basePath={ROUTES.adminProducts} params={params} page={page} pageCount={pageCount} />
          <p className="tabular px-4 py-4 font-mono text-xs text-mute sm:px-6">
            {t.admin.products.showing(first, first + items.length - 1, total)}
          </p>
        </>
      )}
    </>
  );
}
