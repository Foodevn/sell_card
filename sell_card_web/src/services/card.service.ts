import "server-only";

import { CARD_CONDITION_LABELS, CARD_CONDITIONS } from "@/constants/card-conditions";
import { GAME_CODES, GAME_LABELS } from "@/constants/games";
import {
  CARD_LANGUAGE_LABELS,
  CARD_LANGUAGES,
  PRODUCT_TYPE_LABELS,
  PRODUCT_TYPES,
  isHighRarity,
} from "@/constants/products";
import type { Card } from "@/models/card.model";
import {
  toCardDetailDto,
  toCardSummaryDto,
  type CardDetailDto,
  type CardSummaryDto,
  type CatalogFacetsDto,
  type FacetOptionDto,
  type ListCardsQueryDto,
} from "@/models/dto/card.dto";
import { cardRepository } from "@/repositories/card.repository";

// Service: nghiệp vụ (quy tắc của shop). Không biết gì về HTTP hay giao diện,
// lấy dữ liệu qua repository và trả về DTO.

/** Điểm "nổi bật": thẻ đã grade và độ hiếm cao lên trước, sau đó theo giá. */
function featuredScore(card: CardSummaryDto): number {
  return (card.grade ? 2 : 0) + (isHighRarity(card.rarity) ? 1 : 0);
}

const SORTERS: Record<ListCardsQueryDto["sort"], (a: CardSummaryDto, b: CardSummaryDto) => number> = {
  featured: (a, b) => featuredScore(b) - featuredScore(a) || b.priceVnd - a.priceVnd,
  newest: () => 0,
  "price-asc": (a, b) => a.priceVnd - b.priceVnd,
  "price-desc": (a, b) => b.priceVnd - a.priceVnd,
};

function byNewest(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

function countBy<T extends string>(
  cards: Card[],
  values: readonly T[],
  pick: (card: Card) => T | T[] | null,
  label: (value: T) => string,
): FacetOptionDto[] {
  return values
    .map((value) => ({
      value,
      label: label(value),
      count: cards.filter((card) => {
        const picked = pick(card);
        return Array.isArray(picked) ? picked.includes(value) : picked === value;
      }).length,
    }))
    .filter((option) => option.count > 0);
}

export const cardService = {
  async listCards(query: ListCardsQueryDto): Promise<CardSummaryDto[]> {
    const cards = await cardRepository.findMany(query);
    const ordered = query.sort === "newest" ? byNewest(cards) : cards;

    // Quy tắc hiển thị: hàng còn bán (kể cả pre-order) luôn đứng trước hàng đã hết.
    return ordered
      .map((card) => toCardSummaryDto(card, query.conditions))
      .sort((a, b) => Number(b.inStock) - Number(a.inStock) || SORTERS[query.sort](a, b))
      .slice(0, query.limit);
  },

  async listNewArrivals(limit: number): Promise<CardSummaryDto[]> {
    const cards = await cardRepository.findMany({ types: ["single", "graded"] });
    return byNewest(cards)
      .map((card) => toCardSummaryDto(card))
      .filter((card) => card.inStock)
      .slice(0, limit);
  },

  /** Thẻ nổi bật cho trang chủ: thẻ đã chấm điểm đắt nhất còn hàng. */
  async getFeatured(): Promise<CardDetailDto | null> {
    const graded = await cardRepository.findMany({ types: ["graded"] });
    const pick = graded
      .map((card) => toCardDetailDto(card))
      .filter((card) => card.inStock)
      .sort((a, b) => b.priceVnd - a.priceVnd)[0];
    return pick ?? null;
  },

  /** Hàng pre-order gần ngày phát hành nhất. */
  async getNextPreorder(): Promise<CardSummaryDto | null> {
    const sealed = await cardRepository.findMany({ types: ["sealed"] });
    const preorders = sealed
      .filter((card) => card.preorderReleaseDate !== null)
      .sort((a, b) => (a.preorderReleaseDate ?? "").localeCompare(b.preorderReleaseDate ?? ""));
    return preorders[0] ? toCardSummaryDto(preorders[0]) : null;
  },

  async getCard(id: string): Promise<CardDetailDto | null> {
    const card = await cardRepository.findById(id);
    return card ? toCardDetailDto(card) : null;
  },

  /** Các bản in khác của cùng một lá (ngôn ngữ khác, đã grade...). */
  async listOtherVersions(card: CardSummaryDto): Promise<CardSummaryDto[]> {
    const source = await cardRepository.findById(card.id);
    if (!source) return [];
    const versions = await cardRepository.findByPrintGroup(source.printGroup);
    return versions.filter((item) => item.id !== card.id).map((item) => toCardSummaryDto(item));
  },

  async getFacets(): Promise<CatalogFacetsDto> {
    const cards = await cardRepository.findAll();

    const sets = [...new Map(cards.filter((c) => c.number).map((c) => [c.setCode, c.setName]))];
    const rarities = [
      ...new Set(cards.filter((c) => c.productType !== "accessory").map((c) => c.rarity)),
    ];

    return {
      types: countBy(cards, PRODUCT_TYPES, (c) => c.productType, (v) => PRODUCT_TYPE_LABELS[v]),
      games: countBy(cards, GAME_CODES, (c) => c.game, (v) => GAME_LABELS[v]),
      sets: countBy(
        cards,
        sets.map(([code]) => code),
        (c) => c.setCode,
        (code) => `${code} · ${sets.find(([setCode]) => setCode === code)?.[1] ?? ""}`,
      ),
      conditions: countBy(
        cards,
        CARD_CONDITIONS,
        (c) => c.listings.filter((l) => l.stock > 0 && l.condition).map((l) => l.condition!),
        (v) => `${v} · ${CARD_CONDITION_LABELS[v]}`,
      ),
      rarities: countBy(cards, rarities, (c) => c.rarity, (v) => v),
      languages: countBy(cards, CARD_LANGUAGES, (c) => c.language, (v) => CARD_LANGUAGE_LABELS[v]),
    };
  },
};
