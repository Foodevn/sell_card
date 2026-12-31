import type { CardCondition } from "@shared/constants/card-conditions";
import type { GameCode } from "@shared/constants/games";
import type { CardLanguage, ProductType } from "@shared/constants/products";
import { normalize } from "@shared/lib/text";
import type { Card } from "@shared/models/card.model";
import { findShownListing, matchesSet } from "@shared/models/dto/card.dto";

import { select } from "../db/pool";
import { todayInVietnam } from "../lib/time";
import { toCard, type CatalogProductRow, type PriceHistoryRow } from "./mappers/card.mapper";
import { selectProducts } from "./product-rows";

// Repository danh mục cho khách.
//
// Danh mục còn nhỏ (vài trăm sản phẩm) nên đọc MỘT lần toàn bộ hàng đang bán, giữ trong bộ nhớ, rồi lọc / tìm kiếm ở đó.
// Khi lên hàng nghìn sản phẩm: chuyển sang lọc và phân trang bằng SQL.

/**
 * Sửa thẳng trong database, hoặc chạy nhiều tiến trình Node cùng lúc, thì bộ nhớ này không tự biết:
 * danh mục hiện đúng sau tối đa chừng này. Lúc đặt đơn server luôn đọc giá và tồn kho mới từ database.
 */
const CATALOG_TTL_MS = 60_000;

let catalog: { rows: Promise<CatalogProductRow[]>; expiresAt: number } | null = null;

async function fetchCatalogRows(): Promise<CatalogProductRow[]> {
  const [products, prices] = await Promise.all([
    selectProducts({ onSaleOnly: true }),
    select<PriceHistoryRow>("SELECT product_id, month, price FROM price_history"),
  ]);
  const pricesOf = Map.groupBy(prices, (row) => row.product_id);

  // Thứ tự trả về: set phát hành mới trước (bộ lọc set của mỗi game hiện theo thứ tự này),
  // không có set / chưa có ngày phát hành (phụ kiện) xuống cuối; cùng set thì theo id.
  return products
    .map((product) => ({ ...product, price_history: pricesOf.get(product.id) ?? [] }))
    .sort((a, b) => (b.release_date ?? "").localeCompare(a.release_date ?? "") || a.id.localeCompare(b.id));
}

function loadCatalogRows(): Promise<CatalogProductRow[]> {
  if (catalog && catalog.expiresAt > Date.now()) return catalog.rows;
  const loading = { rows: fetchCatalogRows(), expiresAt: Date.now() + CATALOG_TTL_MS };
  catalog = loading;
  // Đọc lỗi thì không giữ lại lỗi đó cho người xem sau.
  loading.rows.catch(() => {
    if (catalog === loading) catalog = null;
  });
  return loading.rows;
}

/** Gọi sau mọi thao tác làm đổi giá, tồn kho hoặc thông tin sản phẩm. */
export function invalidateCatalog(): void {
  catalog = null;
}

/** Trạng thái pre-order tính theo ngày hôm nay nên map lại mỗi lần đọc, không giữ cùng dữ liệu thô. */
async function loadCards(): Promise<Card[]> {
  const rows = await loadCatalogRows();
  const today = todayInVietnam();
  return rows.map((row) => toCard(row, today)).filter((card): card is Card => card !== null);
}

// ---- Tìm kiếm: bỏ dấu tiếng Việt và chấp nhận gõ sai 1 ký tự.

/** Hai chuỗi khác nhau tối đa 1 lần thêm / xoá / đổi ký tự. */
function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function matchesKeyword(card: Card, keyword: string): boolean {
  const haystack = normalize([card.name, card.setCode, card.setName, card.number].join(" "));
  const words = haystack.split(/[^a-z0-9]+/).filter(Boolean);

  return normalize(keyword)
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (token) =>
        haystack.includes(token) ||
        (token.length >= 4 &&
          words.some(
            (word) => withinOneEdit(token, word) || withinOneEdit(token, word.slice(0, token.length)),
          )),
    );
}

export interface FindCardsFilter {
  q?: string;
  types?: ProductType[];
  games?: GameCode[];
  sets?: string[];
  conditions?: CardCondition[];
  rarities?: string[];
  languages?: CardLanguage[];
  minPriceVnd?: number;
  maxPriceVnd?: number;
}

const includesOrEmpty = <T>(list: T[] | undefined, value: T) =>
  !list || list.length === 0 || list.includes(value);

export const cardRepository = {
  async findMany(filter: FindCardsFilter): Promise<Card[]> {
    const cards = await loadCards();
    return cards.filter(
      (card) =>
        includesOrEmpty(filter.types, card.productType) &&
        (!filter.games?.length || (card.game !== null && filter.games.includes(card.game))) &&
        matchesSet(card, filter.sets) &&
        includesOrEmpty(filter.rarities, card.rarity) &&
        includesOrEmpty(filter.languages, card.language) &&
        (!filter.q || matchesKeyword(card, filter.q)) &&
        findShownListing(card, filter) !== undefined,
    );
  },

  async findAll(): Promise<Card[]> {
    return loadCards();
  },

  async findById(id: string): Promise<Card | null> {
    const cards = await loadCards();
    return cards.find((card) => card.id === id) ?? null;
  },

  async findByPrintGroup(printGroup: string): Promise<Card[]> {
    const cards = await loadCards();
    return cards.filter((card) => card.printGroup === printGroup);
  },
};
