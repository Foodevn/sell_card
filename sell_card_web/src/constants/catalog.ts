// Cách sắp xếp và tên tham số trên URL của trang danh mục (/cards?game=...&cond=...).

export const SORT_OPTIONS = ["featured", "newest", "price-asc", "price-desc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const SORT_LABELS: Record<SortOption, string> = {
  featured: "Nổi bật",
  newest: "Mới về",
  "price-asc": "Giá thấp đến cao",
  "price-desc": "Giá cao đến thấp",
};

export function isSortOption(value: string): value is SortOption {
  return (SORT_OPTIONS as readonly string[]).includes(value);
}

/** Tên tham số trên URL. Bộ lọc nhiều giá trị lặp lại tham số: ?game=pokemon&game=mtg */
export const CATALOG_PARAMS = {
  q: "q",
  type: "type",
  game: "game",
  set: "set",
  condition: "cond",
  rarity: "rarity",
  language: "lang",
  minPrice: "min",
  maxPrice: "max",
  sort: "sort",
  page: "page",
} as const;

export type CatalogParam = (typeof CATALOG_PARAMS)[keyof typeof CATALOG_PARAMS];
