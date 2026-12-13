import "server-only";

import type { QueryData } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

import { CACHE_TAGS } from "@/constants/cache";
import type { CardCondition } from "@/constants/card-conditions";
import type { GameCode } from "@/constants/games";
import type { CardLanguage, ProductType } from "@/constants/products";
import { createPublicClient } from "@/lib/supabase/public";
import { normalize } from "@/lib/text";
import type { Card } from "@/models/card.model";

import { toCard } from "./mappers/card.mapper";

// Repository: tầng DUY NHẤT được truy cập database (Supabase).
//
// Danh mục còn nhỏ (vài trăm sản phẩm) nên tải MỘT lần toàn bộ hàng đang bán, cache bằng "use cache"
// (tag CACHE_TAGS.catalog), rồi lọc / tìm kiếm trong bộ nhớ.
// Khi lên hàng nghìn sản phẩm: chuyển sang lọc bằng SQL (where theo cột, tìm gần đúng bằng
// pg_trgm + unaccent, phân trang bằng range / count) thay vì tải hết về server.

// ---- Đọc danh mục từ Supabase

// Một trang sản phẩm kèm mọi thứ cần để dựng `Card` (xem mappers/card.mapper.ts).
// product_types!inner: loại sản phẩm đã ẩn (is_active = FALSE) thì ẩn luôn sản phẩm của loại đó.
const CATALOG_SELECT = `
  id, name, language, finish, first_edition, print_group,
  grading_company, grade_score, cert_number, image_url, art_from, art_to, created_at,
  product_types!inner(code, name, category),
  card_sets(code, name, release_date, games(slug)),
  cards(card_number, rarity, image_url),
  listings(id, condition, price, stock, reserved),
  price_history(month, price)
`;

/** Số sản phẩm mỗi lần gọi: bằng giới hạn "Max rows" mặc định của Supabase API (1000). */
const PAGE_SIZE = 1000;

type PublicClient = ReturnType<typeof createPublicClient>;

// Client anon đã bị RLS giới hạn ở hàng is_active; lọc thêm ở đây cho rõ ý, và để vẫn đúng
// nếu sau này đổi sang client có quyền nhân viên.
function selectCatalogPage(supabase: PublicClient, from: number) {
  return supabase
    .from("products")
    .select(CATALOG_SELECT)
    .eq("is_active", true)
    .eq("product_types.is_active", true)
    .eq("listings.is_active", true)
    .order("id")
    .range(from, from + PAGE_SIZE - 1);
}

/** Một dòng products kèm bảng lồng, kiểu do supabase-js tự suy ra từ CATALOG_SELECT. */
export type CatalogProductRow = QueryData<ReturnType<typeof selectCatalogPage>>[number];

/**
 * Toàn bộ sản phẩm đang bán, dữ liệu thô (chưa map). Cache dùng chung cho mọi người xem:
 * - đặt đơn, đổi trạng thái đơn, sửa sản phẩm qua app phải gọi revalidateTag(CACHE_TAGS.catalog, "max");
 * - cacheLife("hours") là lưới an toàn khi sửa thẳng trên Supabase Dashboard (hiện ra sau tối đa ~1 giờ).
 * Không tính gì phụ thuộc giờ hiện tại ở đây (pre-order tính trong toCard với ngày truyền vào).
 */
async function fetchCatalogRows(): Promise<CatalogProductRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.catalog);
  cacheLife("hours");

  const supabase = createPublicClient();
  const rows: CatalogProductRow[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await selectCatalogPage(supabase, from);
    if (error) {
      throw new Error(`Không tải được danh mục sản phẩm từ Supabase (${error.code}): ${error.message}`);
    }
    rows.push(...data);
    if (data.length < PAGE_SIZE) break;
  }

  // Thứ tự trả về: set phát hành mới trước (bộ lọc set của mỗi game hiện theo thứ tự này),
  // không có set / chưa có ngày phát hành (phụ kiện) xuống cuối; cùng set thì theo id.
  return rows.sort(
    (a, b) =>
      (b.card_sets?.release_date ?? "").localeCompare(a.card_sets?.release_date ?? "") ||
      a.id.localeCompare(b.id),
  );
}

/** Việt Nam dùng UTC+7 quanh năm (không đổi giờ mùa hè). */
const VIETNAM_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD).
 * Với cacheComponents, đọc giờ hiện tại lúc prerender phải nằm trong "use cache". Cache riêng,
 * TÁCH khỏi danh mục: danh mục sống theo tag, còn hàng pre-order chuyển sang "đã phát hành"
 * trong vòng khoảng 1 giờ sau 0h giờ Việt Nam.
 */
async function todayInVietnam(): Promise<string> {
  "use cache";
  cacheLife("hours");
  return new Date(Date.now() + VIETNAM_UTC_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Danh mục đã map sang `Card`. React cache: một trang gọi service nhiều lần (trang chủ ~8 lần)
 * thì trong cùng một lần render chỉ đọc cache và map một lần.
 */
const loadCards = cache(async (): Promise<Card[]> => {
  const [rows, today] = await Promise.all([fetchCatalogRows(), todayInVietnam()]);
  return rows.map((row) => toCard(row, today)).filter((card): card is Card => card !== null);
});

// ---- Tìm kiếm: bỏ dấu tiếng Việt và chấp nhận gõ sai 1 ký tự (giống unaccent + pg_trgm sau này).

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

function hasMatchingListing(card: Card, filter: FindCardsFilter): boolean {
  const { conditions = [], minPriceVnd, maxPriceVnd } = filter;
  return card.listings.some(
    (item) =>
      (conditions.length === 0 ||
        (item.condition !== null && conditions.includes(item.condition) && item.stock > 0)) &&
      (minPriceVnd === undefined || item.priceVnd >= minPriceVnd) &&
      (maxPriceVnd === undefined || item.priceVnd <= maxPriceVnd),
  );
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
        includesOrEmpty(filter.sets, card.setCode) &&
        includesOrEmpty(filter.rarities, card.rarity) &&
        includesOrEmpty(filter.languages, card.language) &&
        (!filter.q || matchesKeyword(card, filter.q)) &&
        hasMatchingListing(card, filter),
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
