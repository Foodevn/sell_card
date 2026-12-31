import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useAdminMessages } from "#i18n";
import { ProductFilters } from "@/components/admin/product-filters";
import { ProductStateTabs } from "@/components/admin/product-state-tabs";
import { ProductTable } from "@/components/admin/product-table";
import { Pagination } from "@/components/ui/pagination";
import { ROUTES } from "@/constants/routes";
import { getAdminMessages, getErrorMessages } from "@/i18n/server";
import { toUrlSearchParams } from "@/models/dto/card.dto";
import { parseListProductsQuery } from "@/models/dto/product.dto";
import { productService } from "@/services/product.service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getAdminMessages();
  return { title: t.admin.title(t.admin.products.title) };
}

// Quản lý sản phẩm: lọc nhanh theo tồn kho, tìm kiếm, bảng, phân trang. searchParams đọc trong <Suspense>.
export default function AdminProductsPage({ searchParams }: PageProps<"/[lang]/admin/products">) {
  const t = useAdminMessages();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-rule px-4 py-5 sm:px-6">
        <div>
          <p className="font-mono text-xs text-mute">{t.admin.breadcrumb(t.admin.products.title)}</p>
          <h1 className="mt-1 text-2xl leading-tight font-bold">{t.admin.products.title}</h1>
        </div>
        <Link href={ROUTES.adminProductNew} className="btn-primary min-h-11">
          {t.admin.products.add}
        </Link>
      </div>
      <Suspense fallback={<p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">{t.admin.products.loading}</p>}>
        <Products searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Products({ searchParams }: { searchParams: PageProps<"/[lang]/admin/products">["searchParams"] }) {
  const t = await getAdminMessages();
  const params = toUrlSearchParams(await searchParams);
  const query = parseListProductsQuery(params);
  const stats = await productService.getStats();

  if (!query.ok) {
    return (
      <>
        <ProductStateTabs stats={stats} />
        <div role="alert" className="px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.catalog.invalidFilter(query.error(await getErrorMessages()))}</p>
          <Link href={ROUTES.adminProducts} className="mt-3 inline-block underline underline-offset-2">
            {t.admin.clearFilters}
          </Link>
        </div>
      </>
    );
  }

  const { items, total, page, pageCount, limit } = await productService.listProducts(query.data);
  const first = (page - 1) * limit + 1;

  return (
    <>
      <ProductStateTabs stats={stats} state={query.data.state} />
      <ProductFilters params={params} />
      <h2 className="sr-only">{t.admin.products.list}</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{stats.total === 0 ? t.admin.products.none : t.admin.products.empty}</p>
          {stats.total > 0 && (
            <Link href={ROUTES.adminProducts} className="btn-secondary mt-1">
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
