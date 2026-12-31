import { isCardCondition, type CardCondition } from "@shared/constants/card-conditions";
import { CATALOG_PARAMS, isSortOption, type SortOption } from "@shared/constants/catalog";
import { isGameCode, type GameCode } from "@shared/constants/games";
import {
  isCardLanguage,
  isProductType,
  type CardFinish,
  type CardLanguage,
  type ProductType,
} from "@shared/constants/products";
import type { ErrorText } from "@shared/i18n/types";
import type { Card, CardArtPalette, Grade, Listing, PricePoint } from "@shared/models/card.model";

// DTO: dữ liệu đi vào (query, body) và đi ra (response) giữa các tầng / client.
// Dùng chung cho server (kiểm tra dữ liệu) và client (kiểu dữ liệu nhận về).

/** Tình trạng tồn kho trả ra ngoài: không lộ số lượng chính xác. */
export type StockState = "in" | "low" | "out";

const LOW_STOCK_THRESHOLD = 2;

export interface ListingDto {
  id: string;
  condition: CardCondition | null;
  priceVnd: number;
  stock: StockState;
}

/** Dữ liệu một ô sản phẩm trong lưới: đủ để hiện tên, set, tình trạng, giá. */
export interface CardSummaryDto {
  id: string;
  game: GameCode | null;
  productType: ProductType;
  name: string;
  setCode: string;
  setName: string;
  number: string;
  rarity: string;
  language: CardLanguage;
  finish: CardFinish;
  firstEdition: boolean;
  imageUrl: string | null;
  art: CardArtPalette;
  grade: Grade | null;
  preorderReleaseDate: string | null;
  /** Giá thấp nhất trong các phiên bản còn hàng (hoặc thấp nhất nếu đã hết hàng). */
  priceVnd: number;
  /** Tình trạng ứng với giá ở trên. */
  condition: CardCondition | null;
  /** Số tình trạng đang có hàng. */
  conditionsInStock: number;
  inStock: boolean;
}

export interface CardDetailDto extends CardSummaryDto {
  listings: ListingDto[];
  priceHistory: PricePoint[];
}

function toStockState(stock: number): StockState {
  if (stock <= 0) return "out";
  return stock <= LOW_STOCK_THRESHOLD ? "low" : "in";
}

function toListingDto(listing: Listing): ListingDto {
  return {
    id: listing.id,
    condition: listing.condition,
    priceVnd: listing.priceVnd,
    stock: toStockState(listing.stock),
  };
}

function cheapest(listings: Listing[]): Listing | undefined {
  return listings.reduce<Listing | undefined>(
    (best, listing) => (!best || listing.priceVnd < best.priceVnd ? listing : best),
    undefined,
  );
}

/** Phần của bộ lọc áp dụng cho từng phiên bản bán (tình trạng, khoảng giá). */
export interface ListingFilter {
  conditions?: CardCondition[];
  minPriceVnd?: number;
  maxPriceVnd?: number;
}

/**
 * Phiên bản đại diện cho sản phẩm trong lưới: rẻ nhất trong các phiên bản còn hàng khớp bộ lọc
 * (sản phẩm đã hết sạch thì xét mọi phiên bản). undefined: sản phẩm không khớp bộ lọc.
 * Danh mục vừa lọc vừa lấy giá hiển thị bằng hàm này, nên giá trên ô luôn nằm trong khoảng khách đang lọc.
 */
export function findShownListing(card: Card, filter: ListingFilter = {}): Listing | undefined {
  const { conditions = [], minPriceVnd = 0, maxPriceVnd = Infinity } = filter;
  const available = card.listings.filter((listing) => listing.stock > 0);
  return cheapest(
    (available.length > 0 ? available : card.listings).filter(
      (listing) =>
        (conditions.length === 0 ||
          (listing.condition !== null && conditions.includes(listing.condition) && listing.stock > 0)) &&
        listing.priceVnd >= minPriceVnd &&
        listing.priceVnd <= maxPriceVnd,
    ),
  );
}

/** @param filter Bộ lọc đang dùng (nếu có): lọc NM thì ô sản phẩm hiện giá NM, không phải giá rẻ nhất của tình trạng khác. */
export function toCardSummaryDto(card: Card, filter?: ListingFilter): CardSummaryDto {
  const available = card.listings.filter((listing) => listing.stock > 0);
  const shown = findShownListing(card, filter);

  return {
    id: card.id,
    game: card.game,
    productType: card.productType,
    name: card.name,
    setCode: card.setCode,
    setName: card.setName,
    number: card.number,
    rarity: card.rarity,
    language: card.language,
    finish: card.finish,
    firstEdition: card.firstEdition,
    imageUrl: card.imageUrl,
    art: card.art,
    grade: card.grade,
    preorderReleaseDate: card.preorderReleaseDate,
    priceVnd: shown?.priceVnd ?? 0,
    condition: shown?.condition ?? null,
    conditionsInStock: available.length,
    inStock: available.length > 0,
  };
}

/**
 * Giá trị lọc set trên URL: kèm game vì mã set chỉ duy nhất trong một game (hai game có thể cùng có set PROMO).
 * Link cũ chỉ có mã set vẫn lọc được, xem matchesSet.
 */
export function setKeyOf({ game, setCode }: Pick<Card, "game" | "setCode">): string {
  return game ? `${game}:${setCode}` : setCode;
}

export function matchesSet(card: Card, sets: string[] = []): boolean {
  return sets.length === 0 || sets.includes(setKeyOf(card)) || sets.includes(card.setCode);
}

export function toCardDetailDto(card: Card): CardDetailDto {
  return {
    ...toCardSummaryDto(card),
    listings: card.listings.map(toListingDto),
    priceHistory: card.priceHistory,
  };
}

/** Tham số lọc danh sách (GET /api/cards và trang /cards dùng chung tên tham số). */
export interface ListCardsQueryDto {
  q?: string;
  types: ProductType[];
  games: GameCode[];
  sets: string[];
  conditions: CardCondition[];
  rarities: string[];
  languages: CardLanguage[];
  minPriceVnd?: number;
  maxPriceVnd?: number;
  sort: SortOption;
  /** Trang thứ mấy, đếm từ 1. */
  page: number;
  /** Số sản phẩm mỗi trang. */
  limit: number;
}

/** 60 chia hết cho 2, 3, 4, 5: hàng cuối của lưới danh mục luôn đủ ô ở mọi bề rộng màn hình. */
export const DEFAULT_LIMIT = 60;
const MAX_LIMIT = 100;

/** Query mặc định (không lọc, sắp xếp nổi bật, trang 1), ghi đè bằng `overrides`. */
export function listCardsQuery(overrides: Partial<ListCardsQueryDto> = {}): ListCardsQueryDto {
  return {
    types: [],
    games: [],
    sets: [],
    conditions: [],
    rarities: [],
    languages: [],
    sort: "featured",
    page: 1,
    limit: DEFAULT_LIMIT,
    ...overrides,
  };
}

/** Một trang kết quả của danh mục. */
export interface CardPageDto {
  items: CardSummaryDto[];
  /** Tổng số sản phẩm khớp bộ lọc (mọi trang). */
  total: number;
  /** Trang đang hiện (đã kẹp vào khoảng 1..pageCount). */
  page: number;
  pageCount: number;
  limit: number;
}

/** Sản phẩm kèm % đổi giá 6 tháng (mục "biến động giá" ở trang chủ). */
export interface PriceMoverDto {
  card: CardSummaryDto;
  /** Giá tháng đầu của lịch sử giá. */
  fromPriceVnd: number;
  /** Tháng đầu của lịch sử giá, dạng YYYY-MM. */
  fromMonth: string;
  /** Làm tròn tới số nguyên: 28 = tăng 28%, -12 = giảm 12%. */
  changePercent: number;
}

export type ParseResult<T> = { ok: true; data: T } | { ok: false; error: ErrorText };

function parseMulti<T extends string>(
  params: URLSearchParams,
  name: string,
  isValid: (value: string) => value is T,
): ParseResult<T[]> {
  const values = params.getAll(name).filter(Boolean);
  const invalid = values.find((value) => !isValid(value));
  if (invalid !== undefined) return { ok: false, error: (t) => t.query.invalid(name, invalid) };
  return { ok: true, data: [...new Set(values as T[])] };
}

function parsePrice(params: URLSearchParams, name: string): ParseResult<number | undefined> {
  const raw = params.get(name)?.replace(/[.,\s]/g, "");
  if (!raw) return { ok: true, data: undefined };
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    return { ok: false, error: (t) => t.query.notAmount(name) };
  }
  return { ok: true, data: value };
}

const isAnyString = (value: string): value is string => value.length > 0;

export function parseListCardsQuery(params: URLSearchParams): ParseResult<ListCardsQueryDto> {
  const q = params.get(CATALOG_PARAMS.q)?.trim() || undefined;

  const types = parseMulti(params, CATALOG_PARAMS.type, isProductType);
  if (!types.ok) return types;
  const games = parseMulti(params, CATALOG_PARAMS.game, isGameCode);
  if (!games.ok) return games;
  const conditions = parseMulti(params, CATALOG_PARAMS.condition, isCardCondition);
  if (!conditions.ok) return conditions;
  const languages = parseMulti(params, CATALOG_PARAMS.language, isCardLanguage);
  if (!languages.ok) return languages;
  const sets = parseMulti(params, CATALOG_PARAMS.set, isAnyString);
  if (!sets.ok) return sets;
  const rarities = parseMulti(params, CATALOG_PARAMS.rarity, isAnyString);
  if (!rarities.ok) return rarities;

  const minPrice = parsePrice(params, CATALOG_PARAMS.minPrice);
  if (!minPrice.ok) return minPrice;
  const maxPrice = parsePrice(params, CATALOG_PARAMS.maxPrice);
  if (!maxPrice.ok) return maxPrice;

  const sortParam = params.get(CATALOG_PARAMS.sort) ?? "featured";
  if (!isSortOption(sortParam)) return { ok: false, error: (t) => t.query.invalid(CATALOG_PARAMS.sort, sortParam) };

  const limitParam = params.get("limit");
  const limit = limitParam === null ? DEFAULT_LIMIT : Number(limitParam);
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return { ok: false, error: (t) => t.query.range("limit", MAX_LIMIT) };
  }

  const pageParam = params.get(CATALOG_PARAMS.page);
  const page = pageParam === null ? 1 : Number(pageParam);
  if (!Number.isInteger(page) || page < 1) {
    return { ok: false, error: (t) => t.query.fromOne(CATALOG_PARAMS.page) };
  }

  return {
    ok: true,
    data: listCardsQuery({
      q,
      types: types.data,
      games: games.data,
      sets: sets.data,
      conditions: conditions.data,
      rarities: rarities.data,
      languages: languages.data,
      minPriceVnd: minPrice.data,
      maxPriceVnd: maxPrice.data,
      sort: sortParam,
      page,
      limit,
    }),
  };
}

/** Một lựa chọn trong bộ lọc, kèm số sản phẩm có giá trị đó. Tên hiện ra: client/src/components/catalog/facet-label.ts. */
export interface FacetOptionDto {
  value: string;
  count: number;
  /** Chỉ có ở bộ lọc set: "SV08 · Surging Sparks". */
  name?: string;
  /** Chỉ có ở bộ lọc set: set thuộc game nào (để chỉ hiện set của game đang lọc). */
  game?: GameCode | null;
}

export interface CatalogFacetsDto {
  types: FacetOptionDto[];
  games: FacetOptionDto[];
  sets: FacetOptionDto[];
  conditions: FacetOptionDto[];
  rarities: FacetOptionDto[];
  languages: FacetOptionDto[];
}

/** GET /api/cards: một trang danh mục. */
export interface CardListResponse {
  data: CardSummaryDto[];
  meta: Omit<CardPageDto, "items">;
}

/** GET /api/cards/:id */
export interface CardPageDataDto {
  card: CardDetailDto;
  /** Các bản in khác của cùng lá (ngôn ngữ khác, đã chấm điểm...). */
  versions: CardSummaryDto[];
  sameSet: CardSummaryDto[];
}

/** GET /api/home */
export interface HomeDto {
  featured: CardDetailDto | null;
  facets: Pick<CatalogFacetsDto, "types" | "games">;
  nextPreorder: CardSummaryDto | null;
  newestGraded: CardSummaryDto[];
  /** Số thẻ lẻ giá từ HOME_BUDGET_MAX_VND trở xuống. */
  budgetCount: number;
  newArrivals: CardSummaryDto[];
  movers: { rising: PriceMoverDto[]; falling: PriceMoverDto[] };
}

/** Ngưỡng "thẻ giá mềm cho người chơi" ở trang chủ. */
export const HOME_BUDGET_MAX_VND = 100_000;
