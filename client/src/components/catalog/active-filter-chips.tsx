import { Link } from "react-router";

import { CATALOG_PARAMS, type CatalogParam } from "@shared/constants/catalog";
import { ROUTES } from "@shared/constants/routes";
import type { CatalogFacetsDto, FacetOptionDto } from "@shared/models/dto/card.dto";
import { facetLabel } from "@/components/catalog/facet-label";
import { CloseIcon } from "@/components/ui/icons";
import { useMessages } from "@/i18n/messages";

// Bộ lọc đang chọn hiện thành chip có nút X (docs/spec.md, "Bộ lọc").
// Mỗi chip là một link bỏ đúng giá trị đó, nên dùng được cả khi chưa tải JavaScript.

interface Chip {
  key: string;
  label: string;
  href: string;
}

/** Link bỏ một giá trị lọc; kết quả đổi nên quay về trang 1. */
function hrefWithout(params: URLSearchParams, name: string, value: string): string {
  const next = new URLSearchParams();
  for (const [key, item] of params) {
    if (key === CATALOG_PARAMS.page || (key === name && item === value)) continue;
    next.append(key, item);
  }
  const query = next.toString();
  return query ? `${ROUTES.cards}?${query}` : ROUTES.cards;
}

export function ActiveFilterChips({ params, facets }: { params: URLSearchParams; facets: CatalogFacetsDto }) {
  const t = useMessages();
  const groups: Array<[CatalogParam, FacetOptionDto[]]> = [
    [CATALOG_PARAMS.type, facets.types],
    [CATALOG_PARAMS.game, facets.games],
    [CATALOG_PARAMS.condition, facets.conditions],
    [CATALOG_PARAMS.set, facets.sets],
    [CATALOG_PARAMS.rarity, facets.rarities],
    [CATALOG_PARAMS.language, facets.languages],
  ];

  const chips: Chip[] = [];
  const q = params.get(CATALOG_PARAMS.q);
  if (q) chips.push({ key: "q", label: `“${q}”`, href: hrefWithout(params, CATALOG_PARAMS.q, q) });

  for (const [name, options] of groups) {
    for (const value of params.getAll(name)) {
      const label = facetLabel(name, options.find((option) => option.value === value) ?? { value }, t);
      chips.push({ key: `${name}-${value}`, label, href: hrefWithout(params, name, value) });
    }
  }

  const min = params.get(CATALOG_PARAMS.minPrice);
  const max = params.get(CATALOG_PARAMS.maxPrice);
  if (min) chips.push({ key: "min", label: t.catalog.priceFrom(t.format.vnd(Number(min))), href: hrefWithout(params, CATALOG_PARAMS.minPrice, min) });
  if (max) chips.push({ key: "max", label: t.catalog.priceTo(t.format.vnd(Number(max))), href: hrefWithout(params, CATALOG_PARAMS.maxPrice, max) });

  if (chips.length === 0) return null;

  const sort = params.get(CATALOG_PARAMS.sort);
  const clearHref = sort ? `${ROUTES.cards}?${CATALOG_PARAMS.sort}=${sort}` : ROUTES.cards;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-rule px-4 py-3 sm:px-5">
      <span className="sr-only">{t.catalog.activeFilters}</span>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          to={chip.href}
          preventScrollReset
          aria-label={t.catalog.removeFilter(chip.label)}
          className="inline-flex min-h-9 items-center gap-1.5 border border-ink py-1 pr-1.5 pl-2.5 text-sm hover:bg-ink hover:text-white"
        >
          {chip.label}
          <CloseIcon width={16} height={16} />
        </Link>
      ))}
      <Link to={clearHref} preventScrollReset className="ml-1 inline-flex min-h-9 items-center text-sm underline underline-offset-2">
        {t.catalog.clearAll}
      </Link>
    </div>
  );
}
