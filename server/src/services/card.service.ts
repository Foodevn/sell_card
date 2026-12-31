import { CARD_CONDITIONS } from "@shared/constants/card-conditions";
import { GAME_CODES } from "@shared/constants/games";
import { CARD_LANGUAGES, PRODUCT_TYPES, isHighRarity, type ProductType } from "@shared/constants/products";
import type { Card } from "@shared/models/card.model";
import {
  HOME_BUDGET_MAX_VND,
  listCardsQuery,
  setKeyOf,
  toCardDetailDto,
  toCardSummaryDto,
  type CardDetailDto,
  type CardPageDto,
  type CardSummaryDto,
  type CardPageDataDto,
  type CatalogFacetsDto,
  type FacetOptionDto,
  type HomeDto,
  type ListCardsQueryDto,
  type PriceMoverDto,
} from "@shared/models/dto/card.dto";

import { cardRepository } from "../repositories/card.repository";

// Service: nghiệp vụ (quy tắc của shop). Không biết gì về HTTP hay giao diện,
// lấy dữ liệu qua repository và trả về DTO.

/** Số thẻ cùng set hiện dưới trang sản phẩm (một hàng trên máy tính). */
const SAME_SET_LIMIT = 4;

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
): FacetOptionDto[] {
  return values
    .map((value) => ({
      value,
      count: cards.filter((card) => {
        const picked = pick(card);
        return Array.isArray(picked) ? picked.includes(value) : picked === value;
      }).length,
    }))
    .filter((option) => option.count > 0);
}

/** % đổi giá từ tháng đầu tới tháng cuối của lịch sử giá; null nếu chưa đủ dữ liệu. */
function priceMover(card: Card): PriceMoverDto | null {
  const first = card.priceHistory[0];
  const last = card.priceHistory[card.priceHistory.length - 1];
  if (!first || !last || first === last || first.priceVnd <= 0) return null;
  return {
    card: toCardSummaryDto(card),
    fromPriceVnd: first.priceVnd,
    fromMonth: first.month,
    changePercent: Math.round(((last.priceVnd - first.priceVnd) / first.priceVnd) * 100),
  };
}

export const cardService = {
  async listCards(query: ListCardsQueryDto): Promise<CardPageDto> {
    const cards = await cardRepository.findMany(query);
    const ordered = query.sort === "newest" ? byNewest(cards) : cards;

    // Quy tắc hiển thị: hàng còn bán (kể cả pre-order) luôn đứng trước hàng đã hết.
    const sorted = ordered
      .map((card) => toCardSummaryDto(card, query))
      .sort((a, b) => Number(b.inStock) - Number(a.inStock) || SORTERS[query.sort](a, b));

    // Trang vượt quá số trang (vd. bỏ bớt bộ lọc trên link cũ) thì hiện trang cuối.
    const pageCount = Math.max(1, Math.ceil(sorted.length / query.limit));
    const page = Math.min(query.page, pageCount);
    const start = (page - 1) * query.limit;

    return {
      items: sorted.slice(start, start + query.limit),
      total: sorted.length,
      page,
      pageCount,
      limit: query.limit,
    };
  },

  async listNewArrivals(
    limit: number,
    types: ProductType[] = ["single", "graded"],
  ): Promise<CardSummaryDto[]> {
    const cards = await cardRepository.findMany({ types });
    return byNewest(cards)
      .map((card) => toCardSummaryDto(card))
      .filter((card) => card.inStock)
      .slice(0, limit);
  },

  /**
   * Hàng còn bán có giá tăng / giảm nhiều nhất trong 6 tháng (theo lịch sử giá).
   * Mỗi lá chỉ lấy một bản in (bản biến động mạnh nhất), để danh sách không lặp một tên nhiều lần.
   */
  async listPriceMovers(limit: number): Promise<{ rising: PriceMoverDto[]; falling: PriceMoverDto[] }> {
    const cards = await cardRepository.findMany({ types: ["single", "graded", "sealed"] });
    const movers = cards
      .map((card) => ({ printGroup: card.printGroup, mover: priceMover(card) }))
      .filter((item): item is { printGroup: string; mover: PriceMoverDto } => item.mover?.card.inStock === true);

    const top = (direction: 1 | -1) => {
      const seen = new Set<string>();
      return movers
        .filter(({ mover }) => mover.changePercent * direction > 0)
        .sort((a, b) => (b.mover.changePercent - a.mover.changePercent) * direction)
        .filter(({ printGroup }) => !seen.has(printGroup) && seen.add(printGroup))
        .slice(0, limit)
        .map(({ mover }) => mover);
    };

    return { rising: top(1), falling: top(-1) };
  },

  /** Thẻ khác trong cùng set (không tính các bản in của chính lá đang xem), hàng còn bán lên trước. */
  async listSameSet(card: CardSummaryDto, limit: number): Promise<CardSummaryDto[]> {
    if (card.productType === "accessory") return [];
    const source = await cardRepository.findById(card.id);
    const cards = await cardRepository.findMany({ sets: [setKeyOf(card)], types: ["single", "graded"] });
    return cards
      .filter((item) => item.id !== card.id && item.printGroup !== source?.printGroup)
      .map((item) => toCardSummaryDto(item))
      .sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.priceVnd - a.priceVnd)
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

  /** Mọi dữ liệu của trang chi tiết sản phẩm. */
  async getCardPage(id: string): Promise<CardPageDataDto | null> {
    const card = await this.getCard(id);
    if (!card) return null;
    const [versions, sameSet] = await Promise.all([this.listOtherVersions(card), this.listSameSet(card, SAME_SET_LIMIT)]);
    return { card, versions, sameSet };
  },

  /** Mọi dữ liệu của trang chủ. */
  async getHome(): Promise<HomeDto> {
    const [featured, facets, nextPreorder, newestGraded, budget, newArrivals, movers] = await Promise.all([
      this.getFeatured(),
      this.getFacets(),
      this.getNextPreorder(),
      this.listNewArrivals(3, ["graded"]),
      this.listCards(listCardsQuery({ types: ["single"], maxPriceVnd: HOME_BUDGET_MAX_VND, limit: 1 })),
      this.listNewArrivals(8),
      this.listPriceMovers(5),
    ]);
    return {
      featured,
      facets: { types: facets.types, games: facets.games },
      nextPreorder,
      newestGraded,
      budgetCount: budget.total,
      newArrivals,
      movers,
    };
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

    // Set chỉ tính theo thẻ có số thứ tự (không tính hàng seal, phụ kiện); xếp theo thứ tự game.
    const sets = new Map(
      cards
        .filter((c) => c.number && c.game)
        .map((c) => [setKeyOf(c), { code: c.setCode, name: c.setName, game: c.game! }] as const)
        .sort(([, a], [, b]) => GAME_CODES.indexOf(a.game) - GAME_CODES.indexOf(b.game)),
    );
    const rarities = [
      ...new Set(cards.filter((c) => c.productType !== "accessory").map((c) => c.rarity)),
    ];

    return {
      types: countBy(cards, PRODUCT_TYPES, (c) => c.productType),
      games: countBy(cards, GAME_CODES, (c) => c.game),
      sets: countBy(cards, [...sets.keys()], setKeyOf).map((option) => {
        const set = sets.get(option.value)!;
        return { ...option, name: `${set.code} · ${set.name}`, game: set.game };
      }),
      conditions: countBy(cards, CARD_CONDITIONS, (c) =>
        c.listings.filter((l) => l.stock > 0 && l.condition).map((l) => l.condition!),
      ),
      rarities: countBy(cards, rarities, (c) => c.rarity),
      languages: countBy(cards, CARD_LANGUAGES, (c) => c.language),
    };
  },
};
