import {
  LOW_STOCK_THRESHOLD,
  MAX_PRICE_VND,
  MAX_STOCK_CHANGE,
  PRODUCT_PARAMS,
  isProductSortOption,
  isProductState,
  type ProductSortOption,
  type ProductState,
  type StockChangeType,
} from "@shared/constants/admin-products";
import { isCardCondition, type CardCondition } from "@shared/constants/card-conditions";
import { isGameCode, type GameCode } from "@shared/constants/games";
import {
  isCardFinish,
  isCardLanguage,
  isGradingCompany,
  isProductType,
  type CardFinish,
  type CardLanguage,
  type ProductType,
} from "@shared/constants/products";
import type { ErrorMessages, ErrorText } from "@shared/i18n/types";
import type { Grade } from "@shared/models/card.model";
import type { AdminListing, AdminProduct, CardSetOption, InventoryChange, ProductTypeOption } from "@shared/models/product.model";

import type { ParseResult } from "./card.dto";

// DTO sản phẩm cho trang quản trị. Khác card.dto: có số tồn chính xác, chỉ gửi cho nhân viên.

export interface AdminListingDto extends AdminListing {
  /** Bán được = tồn - đang giữ. */
  available: number;
}

export interface AdminProductDto extends Omit<AdminProduct, "createdAt" | "listings"> {
  /** ISO 8601 */
  createdAt: string;
  listings: AdminListingDto[];
}

export interface InventoryChangeDto extends Omit<InventoryChange, "createdAt"> {
  createdAt: string;
}

export interface AdminProductDetailDto extends AdminProductDto {
  /** Mới nhất trước. */
  inventory: InventoryChangeDto[];
}

export interface ProductFormOptionsDto {
  types: ProductTypeOption[];
  sets: CardSetOption[];
  rarities: string[];
}

export function toAdminProductDto(product: AdminProduct): AdminProductDto {
  return {
    ...product,
    createdAt: product.createdAt.toISOString(),
    listings: product.listings.map((listing) => ({ ...listing, available: listing.stock - listing.reserved })),
  };
}

export function toInventoryChangeDto(change: InventoryChange): InventoryChangeDto {
  return { ...change, createdAt: change.createdAt.toISOString() };
}

export function matchesState(product: AdminProductDto, state: ProductState): boolean {
  if (state === "hidden") return !product.isActive;
  if (!product.isActive) return false;
  if (state === "active") return true;
  return product.listings.some(
    ({ isActive, available }) =>
      isActive && (state === "out" ? available <= 0 : available > 0 && available <= LOW_STOCK_THRESHOLD),
  );
}

// ---- Danh sách

export interface ListProductsQueryDto {
  q?: string;
  type?: ProductType;
  game?: GameCode;
  state?: ProductState;
  sort: ProductSortOption;
  page: number;
  limit: number;
}

export const PRODUCTS_PAGE_SIZE = 30;

export interface ProductPageDto {
  items: AdminProductDto[];
  total: number;
  page: number;
  pageCount: number;
  limit: number;
}

export interface ProductStatsDto {
  total: number;
  byState: Record<ProductState, number>;
}

export function parseListProductsQuery(params: URLSearchParams): ParseResult<ListProductsQueryDto> {
  const q = params.get(PRODUCT_PARAMS.q)?.trim() || undefined;

  const type = params.get(PRODUCT_PARAMS.type) || undefined;
  if (type !== undefined && !isProductType(type)) return { ok: false, error: (t) => t.query.invalid(t.query.type, type) };

  const game = params.get(PRODUCT_PARAMS.game) || undefined;
  if (game !== undefined && !isGameCode(game)) return { ok: false, error: (t) => t.query.invalid(t.query.game, game) };

  const state = params.get(PRODUCT_PARAMS.state) || undefined;
  if (state !== undefined && !isProductState(state)) return { ok: false, error: (t) => t.query.invalid(t.query.status, state) };

  const sort = params.get(PRODUCT_PARAMS.sort) || "newest";
  if (!isProductSortOption(sort)) return { ok: false, error: (t) => t.query.invalid(t.query.sort, sort) };

  const pageParam = params.get(PRODUCT_PARAMS.page);
  const page = pageParam === null ? 1 : Number(pageParam);
  if (!Number.isInteger(page) || page < 1) return { ok: false, error: (t) => t.query.fromOne(t.query.page) };

  return { ok: true, data: { q, type, game, state, sort, page, limit: PRODUCTS_PAGE_SIZE } };
}

// ---- Dữ liệu ghi

export interface NewSetDto {
  game: GameCode;
  code: string;
  name: string;
  releaseDate: string | null;
}

/** Thông tin sản phẩm (thêm và sửa). Trường không dùng cho loại đó thì null, database bỏ qua. */
export interface ProductInfoDto {
  typeCode: string;
  name: string;
  setId: number | null;
  newSet: NewSetDto | null;
  number: string | null;
  rarity: string | null;
  language: CardLanguage;
  finish: CardFinish;
  firstEdition: boolean;
  grade: Grade | null;
}

export interface NewListingDto {
  condition: CardCondition | null;
  priceVnd: number;
  stock: number;
  unitCostVnd: number | null;
}

export interface CreateProductDto extends ProductInfoDto {
  listings: NewListingDto[];
}

export interface SaveListingDto {
  condition: CardCondition | null;
  priceVnd: number;
  isActive: boolean;
}

export interface StockChangeDto {
  listingId: string;
  type: StockChangeType;
  quantity: number;
  unitCostVnd: number | null;
  note: string | null;
}

const fail = (error: ErrorText) => ({ ok: false, error }) as const;
const INVALID_BODY = fail((t) => t.invalidBody);

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

const trimmed = (value: unknown) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "");

type Field = keyof ErrorMessages["product"]["fields"];

const tooLong = (field: Field, max: number) => fail(({ product }) => product.tooLong(product.fields[field], max));

function requiredText(value: unknown, field: Field, max: number): ParseResult<string> {
  const text = trimmed(value);
  if (!text) return fail(({ product }) => product.required(product.fields[field]));
  if (text.length > max) return tooLong(field, max);
  return { ok: true, data: text };
}

function isAmount(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

const isPrice = (value: unknown): value is number => isAmount(value, 1, MAX_PRICE_VND);
const INVALID_PRICE = fail((t) => t.product.priceInvalid);

function parseCost(value: unknown): ParseResult<number | null> {
  if (value === null || value === undefined) return { ok: true, data: null };
  return isAmount(value, 0, MAX_PRICE_VND) ? { ok: true, data: value } : fail((t) => t.product.costInvalid);
}

function parseCondition(value: unknown): ParseResult<CardCondition | null> {
  if (value === null || value === undefined) return { ok: true, data: null };
  return typeof value === "string" && isCardCondition(value) ? { ok: true, data: value } : fail((t) => t.product.conditionInvalid);
}

/** Ngày có thật dạng YYYY-MM-DD (2026-02-30 bị loại). */
function isIsoDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function parseNewSet(value: unknown): ParseResult<NewSetDto> {
  const set = asRecord(value);
  if (!set) return INVALID_BODY;
  const game = trimmed(set.game);
  if (!isGameCode(game)) return fail((t) => t.product.chooseGame);
  const code = requiredText(set.code, "setCode", 20);
  if (!code.ok) return code;
  const name = requiredText(set.name, "setName", 150);
  if (!name.ok) return name;
  const releaseDate = parseReleaseDate(set.releaseDate);
  if (!releaseDate.ok) return releaseDate;
  return { ok: true, data: { game, code: code.data.toUpperCase(), name: name.data, releaseDate: releaseDate.data } };
}

/** Ngày phát hành bỏ trống nghĩa là đã phát hành (không phải hàng đặt trước). */
function parseReleaseDate(value: unknown): ParseResult<string | null> {
  const date = trimmed(value) || null;
  return date && !isIsoDate(date) ? fail((t) => t.product.releaseDateInvalid) : { ok: true, data: date };
}

export interface UpdateSetDto {
  name: string;
  releaseDate: string | null;
}

/** Body của PATCH /api/admin/sets/:id. */
export function parseUpdateSet(input: unknown): ParseResult<UpdateSetDto> {
  const body = asRecord(input);
  if (!body) return INVALID_BODY;
  const name = requiredText(body.name, "setName", 150);
  if (!name.ok) return name;
  const releaseDate = parseReleaseDate(body.releaseDate);
  if (!releaseDate.ok) return releaseDate;
  return { ok: true, data: { name: name.data, releaseDate: releaseDate.data } };
}

/** Body của PUT /api/admin/products/:id; loại nào cần trường nào do service kiểm tra theo product_types. */
export function parseProductInfo(input: unknown): ParseResult<ProductInfoDto> {
  const body = asRecord(input);
  if (!body) return INVALID_BODY;

  const typeCode = requiredText(body.typeCode, "type", 30);
  if (!typeCode.ok) return typeCode;
  const name = requiredText(body.name, "name", 150);
  if (!name.ok) return name;

  let newSet: NewSetDto | null = null;
  if (body.newSet) {
    const parsed = parseNewSet(body.newSet);
    if (!parsed.ok) return parsed;
    newSet = parsed.data;
  }
  const setId = body.setId ?? null;
  if (setId !== null && !isAmount(setId, 1, 2_147_483_647)) return fail((t) => t.product.setInvalid);

  const number = trimmed(body.number) || null;
  if (number && number.length > 30) return tooLong("number", 30);
  const rarity = trimmed(body.rarity) || null;
  if (rarity && rarity.length > 50) return tooLong("rarity", 50);

  const language = trimmed(body.language) || "EN";
  if (!isCardLanguage(language)) return fail((t) => t.product.languageInvalid);
  const finish = trimmed(body.finish) || "normal";
  if (!isCardFinish(finish)) return fail((t) => t.product.finishInvalid);

  let grade: Grade | null = null;
  const rawGrade = asRecord(body.grade);
  if (rawGrade) {
    const company = trimmed(rawGrade.company);
    if (!isGradingCompany(company)) return fail((t) => t.product.chooseGrader);
    const score = trimmed(rawGrade.score).replace(",", ".");
    if (!/^(10|[1-9](\.5)?)$/.test(score)) return fail((t) => t.product.gradeInvalid);
    const certNumber = requiredText(rawGrade.certNumber, "certificate", 30);
    if (!certNumber.ok) return certNumber;
    grade = { company, score, certNumber: certNumber.data };
  }

  return {
    ok: true,
    data: {
      typeCode: typeCode.data,
      name: name.data,
      setId,
      newSet,
      number,
      rarity,
      language,
      finish,
      firstEdition: body.firstEdition === true,
      grade,
    },
  };
}

/** Body của POST /api/admin/products. */
export function parseCreateProduct(input: unknown): ParseResult<CreateProductDto> {
  const info = parseProductInfo(input);
  if (!info.ok) return info;

  const rows = asRecord(input)?.listings;
  if (!Array.isArray(rows) || rows.length === 0) return fail((t) => t.product.needPrice);
  const listings: NewListingDto[] = [];
  for (const item of rows) {
    const row = asRecord(item);
    if (!row) return INVALID_BODY;
    const condition = parseCondition(row.condition);
    if (!condition.ok) return condition;
    if (listings.some((listing) => listing.condition === condition.data)) return fail((t) => t.product.duplicateCondition);
    if (!isPrice(row.priceVnd)) return INVALID_PRICE;
    if (!isAmount(row.stock, 0, MAX_STOCK_CHANGE)) return fail((t) => t.product.stockInvalid);
    const cost = parseCost(row.unitCostVnd);
    if (!cost.ok) return cost;
    listings.push({ condition: condition.data, priceVnd: row.priceVnd, stock: row.stock, unitCostVnd: cost.data });
  }
  return { ok: true, data: { ...info.data, listings } };
}

/** Body của PATCH /api/admin/products/:id. */
export function parseProductActive(input: unknown): ParseResult<{ isActive: boolean }> {
  const isActive = asRecord(input)?.isActive;
  return typeof isActive === "boolean" ? { ok: true, data: { isActive } } : INVALID_BODY;
}

/** Body của PUT /api/admin/products/:id/listings. */
export function parseSaveListing(input: unknown): ParseResult<SaveListingDto> {
  const body = asRecord(input);
  if (!body || typeof body.isActive !== "boolean") return INVALID_BODY;
  const condition = parseCondition(body.condition);
  if (!condition.ok) return condition;
  if (!isPrice(body.priceVnd)) return INVALID_PRICE;
  return { ok: true, data: { condition: condition.data, priceVnd: body.priceVnd, isActive: body.isActive } };
}

/** Body của POST /api/admin/products/:id/stock. */
export function parseStockChange(input: unknown): ParseResult<StockChangeDto> {
  const body = asRecord(input);
  if (!body || typeof body.listingId !== "string") return INVALID_BODY;
  const { type, quantity } = body;
  if (type !== "purchase" && type !== "adjustment") return INVALID_BODY;
  const min = type === "purchase" ? 1 : -MAX_STOCK_CHANGE;
  if (!isAmount(quantity, min, MAX_STOCK_CHANGE) || quantity === 0) return fail((t) => t.product.quantityInvalid);
  const cost = parseCost(type === "purchase" ? body.unitCostVnd : null);
  if (!cost.ok) return cost;
  const note = trimmed(body.note);
  if (note.length > 300) return tooLong("note", 300);
  // Kiểm kho lệch thì phải biết vì sao (mất, hỏng, đếm nhầm).
  if (type === "adjustment" && !note) return fail((t) => t.product.adjustReasonMissing);
  return { ok: true, data: { listingId: body.listingId, type, quantity, unitCostVnd: cost.data, note: note || null } };
}
