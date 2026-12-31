// Trang quản trị sản phẩm /admin/products: nhóm lọc nhanh, sắp xếp, tham số URL, giới hạn khi nhập liệu.

/** out / low chỉ xét sản phẩm đang bán, theo từng tình trạng (NM hết mà LP còn vẫn tính là "hết"). */
export const PRODUCT_STATES = ["active", "hidden", "out", "low"] as const;
export type ProductState = (typeof PRODUCT_STATES)[number];

/** Còn từ 1 tới mức này là "sắp hết". */
export const LOW_STOCK_THRESHOLD = 2;

export const PRODUCT_SORT_OPTIONS = ["newest", "name", "stock-asc", "price-desc"] as const;
export type ProductSortOption = (typeof PRODUCT_SORT_OPTIONS)[number];

/** /admin/products?q=...&type=single&game=pokemon&state=low&sort=name&page=2 */
export const PRODUCT_PARAMS = {
  q: "q",
  type: "type",
  game: "game",
  state: "state",
  sort: "sort",
  page: "page",
} as const;

export const STOCK_CHANGE_TYPES = ["purchase", "adjustment"] as const;
export type StockChangeType = (typeof STOCK_CHANGE_TYPES)[number];

export const INVENTORY_TYPES = ["purchase", "sale", "return", "adjustment", "break_out", "break_in"] as const;
export type InventoryType = (typeof INVENTORY_TYPES)[number];

export const MAX_PRICE_VND = 10_000_000_000;
export const MAX_STOCK_CHANGE = 100_000;

/** Khớp giới hạn của bucket product-images (sql/tcg_shop_schema.sql phần 10) và dưới giới hạn body của Vercel (4,5 MB). */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

export function isProductState(value: string): value is ProductState {
  return (PRODUCT_STATES as readonly string[]).includes(value);
}

export function isProductSortOption(value: string): value is ProductSortOption {
  return (PRODUCT_SORT_OPTIONS as readonly string[]).includes(value);
}
