import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { CardList } from "@/components/card/card-list";
import { ActiveFilterChips } from "@/components/catalog/active-filter-chips";
import { CatalogSidebar, CatalogToolbar } from "@/components/catalog/catalog-filters";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { ROUTES } from "@/constants/routes";
import { parseListCardsQuery, toUrlSearchParams, type CatalogFacetsDto } from "@/models/dto/card.dto";
import { cardService } from "@/services/card.service";

export const metadata: Metadata = {
  title: "Tất cả sản phẩm",
  description: "Thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm và phụ kiện. Lọc theo game, set, tình trạng, ngôn ngữ, giá.",
};

// Trang danh mục: Tech Grid nhẹ (lưới mảnh, nhãn mono cho mã set và tình trạng; tên và giá dùng sans).
// searchParams là dữ liệu lúc request: chỉ đọc bên trong <Suspense> để phần khung trang vẫn prerender được.
export default function CardsPage({ searchParams }: PageProps<"/cards">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <Catalog searchParams={searchParams} />
    </Suspense>
  );
}

async function Catalog({ searchParams }: { searchParams: PageProps<"/cards">["searchParams"] }) {
  const params = toUrlSearchParams(await searchParams);
  const query = parseListCardsQuery(params);
  const facets = await cardService.getFacets();

  if (!query.ok) {
    return (
      <CatalogShell facets={facets} title="Tất cả sản phẩm" count={0}>
        <div role="alert" className="px-4 py-16 text-center sm:px-5">
          <p className="font-semibold">Bộ lọc trên đường dẫn không hợp lệ ({query.error}).</p>
          <Link href={ROUTES.cards} className="mt-3 inline-block underline underline-offset-2">
            Xoá bộ lọc và xem tất cả
          </Link>
        </div>
      </CatalogShell>
    );
  }

  const { items: cards, total, page, pageCount, limit } = await cardService.listCards(query.data);
  const q = query.data.q;
  const first = (page - 1) * limit + 1;

  return (
    <CatalogShell facets={facets} title={q ? `Kết quả cho “${q}”` : "Tất cả sản phẩm"} count={total}>
      <ActiveFilterChips params={params} facets={facets} />
      <h2 className="sr-only">Danh sách sản phẩm</h2>
      <CardList
        cards={cards}
        priorityCount={4}
        empty={
          <div className="flex flex-col items-center gap-3">
            <p className="font-semibold text-ink">Không có sản phẩm nào khớp bộ lọc.</p>
            <p>Thử bỏ bớt bộ lọc, hoặc tìm bằng tên thẻ không dấu.</p>
            <Link href={ROUTES.cards} className="btn-secondary mt-2">
              Xem tất cả sản phẩm
            </Link>
          </div>
        }
      />
      <CatalogPagination params={params} page={page} pageCount={pageCount} />
      {cards.length > 0 && (
        <p className="tabular px-4 py-4 font-mono text-xs text-mute sm:px-5">
          {pageCount > 1
            ? `Hiện ${first}–${first + cards.length - 1} trong ${total} sản phẩm (trang ${page}/${pageCount}).`
            : `Hiện ${total} sản phẩm.`}{" "}
          Giá và hình hiện là dữ liệu mẫu.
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
  return (
    <div className="grid flex-1 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <CatalogSidebar facets={facets} />
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-rule px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <nav aria-label="Đường dẫn" className="font-mono text-xs text-mute">
              <Link href={ROUTES.home} className="hover:underline">
                Trang chủ
              </Link>{" "}
              / Sản phẩm
            </nav>
            <h1 className="mt-1 text-2xl leading-tight font-bold break-words">{title}</h1>
            <p className="tabular font-mono text-xs text-mute">{count} sản phẩm</p>
          </div>
          <CatalogToolbar facets={facets} resultCount={count} />
        </div>
        {children}
      </div>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid flex-1 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-busy="true">
      <div className="hidden border-r border-rule lg:block" />
      <div>
        <div className="h-[6.5rem] border-b border-rule px-4 py-4 sm:px-5">
          <p className="font-mono text-sm text-mute">Đang tải sản phẩm…</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="border-r border-b border-rule p-4">
              <div className="aspect-[5/7] animate-pulse bg-cell" />
              <div className="mt-3 h-4 w-3/4 bg-cell" />
              <div className="mt-2 h-5 w-1/2 bg-cell" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

