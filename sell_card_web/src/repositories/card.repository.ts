import "server-only";

import type { CardCondition } from "@/constants/card-conditions";
import type { GameCode } from "@/constants/games";
import type { CardLanguage, ProductType } from "@/constants/products";
import type { Card } from "@/models/card.model";

import { SAMPLE_CARDS } from "./sample-data";

// Repository: tầng DUY NHẤT được truy cập database.
// Hiện dùng dữ liệu mẫu trong bộ nhớ (thư mục sample-data/); khi có Supabase chỉ cần sửa thân các hàm
// bên dưới, service / controller / UI không phải đổi.

// ---- Tìm kiếm: bỏ dấu tiếng Việt và chấp nhận gõ sai 1 ký tự (giống unaccent + pg_trgm sau này).

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
}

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
    return SAMPLE_CARDS.filter(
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
    return SAMPLE_CARDS;
  },

  async findById(id: string): Promise<Card | null> {
    return SAMPLE_CARDS.find((card) => card.id === id) ?? null;
  },

  async findByPrintGroup(printGroup: string): Promise<Card[]> {
    return SAMPLE_CARDS.filter((card) => card.printGroup === printGroup);
  },
};
