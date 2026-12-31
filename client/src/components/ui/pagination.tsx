import { Link } from "react-router";

import { cx } from "@shared/lib/format";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { useMessages } from "@/i18n/messages";

// Phân trang dùng chung (danh mục, quản trị người dùng): link thường (chạy cả khi chưa tải JavaScript,
// chia sẻ được), giữ nguyên các tham số lọc khác trên URL. Trang 1 thì bỏ tham số `page`.

const PAGE_PARAM = "page";

function pageHref(basePath: string, params: URLSearchParams, page: number): string {
  const next = new URLSearchParams(params);
  if (page <= 1) next.delete(PAGE_PARAM);
  else next.set(PAGE_PARAM, String(page));
  const query = next.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** Số trang cần hiện: trang đầu, trang cuối và hai bên trang hiện tại; null là dấu "…". */
function pageItems(page: number, pageCount: number): Array<number | null> {
  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((item) => item >= 1 && item <= pageCount)
    .sort((a, b) => a - b);

  return pages.flatMap((item, index) => (index > 0 && item - pages[index - 1] > 1 ? [null, item] : [item]));
}

const cell = "grid min-h-11 min-w-11 place-items-center px-3 font-mono text-sm";

export function Pagination({
  basePath,
  params,
  page,
  pageCount,
}: {
  /** Đường dẫn trang, vd. ROUTES.cards. */
  basePath: string;
  /** Tham số hiện tại trên URL (bộ lọc, sắp xếp). */
  params: URLSearchParams;
  page: number;
  pageCount: number;
}) {
  const t = useMessages();
  if (pageCount <= 1) return null;

  const prev = page > 1 ? pageHref(basePath, params, page - 1) : null;
  const next = page < pageCount ? pageHref(basePath, params, page + 1) : null;

  return (
    <nav aria-label={t.pagination.label} className="flex items-stretch border-b border-rule">
      {prev ? (
        <Link to={prev} rel="prev" className={cx(cell, "grid-flow-col gap-1 border-r border-rule hover:bg-cell")}>
          <ChevronLeftIcon />
          <span className="max-sm:sr-only">{t.pagination.previous}</span>
        </Link>
      ) : (
        <span aria-hidden="true" className={cx(cell, "border-r border-rule text-rule")}>
          <ChevronLeftIcon />
        </span>
      )}

      <ol className="flex flex-1 items-stretch">
        {pageItems(page, pageCount).map((item, index) =>
          item === null ? (
            <li key={`gap-${index}`} aria-hidden="true" className={cx(cell, "border-r border-rule text-mute")}>
              …
            </li>
          ) : (
            <li key={item} className="border-r border-rule">
              {item === page ? (
                <span aria-current="page" className={cx(cell, "bg-ink font-semibold text-white")}>
                  <span className="sr-only">{t.pagination.page} </span>
                  {item}
                </span>
              ) : (
                <Link to={pageHref(basePath, params, item)} className={cx(cell, "tabular hover:bg-cell")}>
                  <span className="sr-only">{t.pagination.page} </span>
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ol>

      {next ? (
        <Link to={next} rel="next" className={cx(cell, "grid-flow-col gap-1 border-l border-rule hover:bg-cell")}>
          <span className="max-sm:sr-only">{t.pagination.next}</span>
          <ChevronRightIcon />
        </Link>
      ) : (
        <span aria-hidden="true" className={cx(cell, "border-l border-rule text-rule")}>
          <ChevronRightIcon />
        </span>
      )}
    </nav>
  );
}
