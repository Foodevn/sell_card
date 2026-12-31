import type { ReactNode } from "react";
import { Link, type LoaderFunctionArgs, useLoaderData, useSearchParams } from "react-router";

import { CATALOG_PARAMS } from "@shared/constants/catalog";
import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import type { CardListResponse, CatalogFacetsDto } from "@shared/models/dto/card.dto";
import { CardList } from "@/components/card/card-list";
import { ActiveFilterChips } from "@/components/catalog/active-filter-chips";
import { CatalogSidebar, CatalogToolbar } from "@/components/catalog/catalog-filters";
import { Pagination } from "@/components/ui/pagination";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";
import { callApi, load, throwLoadError } from "@/lib/api";

interface CatalogData {
  facets: CatalogFacetsDto;
  /** null: bộ lọc trên URL không hợp lệ, lý do ở `error`. */
  list: CardListResponse | null;
  error: string | null;
}

export async function loader({ request }: LoaderFunctionArgs): Promise<CatalogData> {
  const [facets, list] = await Promise.all([
    load<CatalogFacetsDto>(request, API_ROUTES.cardFacets),
    callApi<CardListResponse>(API_ROUTES.cards + new URL(request.url).search, { signal: request.signal }),
  ]);
  if (list.ok) return { facets, list: list.body, error: null };
  if (list.status === 400) return { facets, list: null, error: list.error ?? "" };
  return throwLoadError(request, list);
}

// Trang danh mục: Tech Grid nhẹ (lưới mảnh, nhãn mono cho mã set và tình trạng; tên và giá dùng sans).
export function Component() {
  const t = useMessages();
  const { facets, list, error } = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const q = params.get(CATALOG_PARAMS.q)?.trim();
  useTitle(q ? t.catalog.resultsFor(q) : t.catalog.title);

  if (!list) {
    return (
      <CatalogShell facets={facets} title={t.catalog.title} count={0}>
        <div role="alert" className="px-4 py-16 text-center sm:px-5">
          <p className="font-semibold">{t.catalog.invalidFilter(error ?? "")}</p>
          <Link to={ROUTES.cards} className="mt-3 inline-block underline underline-offset-2">
            {t.catalog.clearAndViewAll}
          </Link>
        </div>
      </CatalogShell>
    );
  }

  const { data: cards, meta } = list;
  const { total, page, pageCount, limit } = meta;
  const first = (page - 1) * limit + 1;

  return (
    <CatalogShell facets={facets} title={q ? t.catalog.resultsFor(q) : t.catalog.title} count={total}>
      <ActiveFilterChips params={params} facets={facets} />
      <h2 className="sr-only">{t.catalog.list}</h2>
      <CardList
        cards={cards}
        priorityCount={4}
        empty={
          <div className="flex flex-col items-center gap-3">
            <p className="font-semibold text-ink">{t.catalog.empty}</p>
            <p>{t.catalog.emptyHint}</p>
            <Link to={ROUTES.cards} className="btn-secondary mt-2">
              {t.common.viewAllProducts}
            </Link>
          </div>
        }
      />
      <Pagination basePath={ROUTES.cards} params={params} page={page} pageCount={pageCount} />
      {cards.length > 0 && (
        <p className="tabular px-4 py-4 font-mono text-xs text-mute sm:px-5">
          {pageCount > 1
            ? t.catalog.showing(first, first + cards.length - 1, total, page, pageCount)
            : t.catalog.showingAll(total)}{" "}
          {t.catalog.sampleData}
        </p>
      )}
    </CatalogShell>
  );
}

function CatalogShell({
  facets,
  title,
  count,
  children,
}: {
  facets: CatalogFacetsDto;
  title: string;
  count: number;
  children: ReactNode;
}) {
  const t = useMessages();
  return (
    <div className="grid flex-1 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <CatalogSidebar facets={facets} />
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-rule px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <nav aria-label={t.common.breadcrumb} className="font-mono text-xs text-mute">
              <Link to={ROUTES.home} className="hover:underline">
                {t.common.home}
              </Link>{" "}
              / {t.common.products}
            </nav>
            <h1 className="mt-1 text-2xl leading-tight font-bold break-words">{title}</h1>
            <p className="tabular font-mono text-xs text-mute">{t.common.productCount(count)}</p>
          </div>
          <CatalogToolbar facets={facets} resultCount={count} />
        </div>
        {children}
      </div>
    </div>
  );
}
