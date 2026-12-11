import { CARD_CONDITIONS, type CardCondition } from "@/constants/card-conditions";
import type { GameCode } from "@/constants/games";
import type { CardFinish, CardLanguage, GradingCompany } from "@/constants/products";
import type { Card, Listing, PricePoint } from "@/models/card.model";

// Hàm dựng dữ liệu mẫu: viết gọn từng lá (giá NM + tồn kho theo tình trạng + % đổi giá 6 tháng),
// phần còn lại (giá từng tình trạng, lịch sử giá) được suy ra cố định, lần chạy nào cũng giống nhau.
// Khi chuyển sang Supabase, các file trong thư mục này sẽ thành supabase/seed.sql.

export const HISTORY_MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

/** Làm tròn giá như shop vẫn niêm yết: dưới 200k tròn nghìn, dưới 2 triệu tròn chục nghìn, còn lại tròn 50k. */
export function roundPrice(value: number): number {
  const step = value < 200_000 ? 1_000 : value < 2_000_000 ? 10_000 : 50_000;
  return Math.max(step, Math.round(value / step) * step);
}

/** Lịch sử giá 6 tháng gần nhất, tính từ giá hiện tại và tỉ lệ giá từng tháng so với hiện tại. */
export function history(currentVnd: number, ratios: number[]): PricePoint[] {
  return HISTORY_MONTHS.map((month, index) => ({
    month,
    priceVnd: roundPrice(currentVnd * (ratios[index] ?? 1)),
  }));
}

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

/**
 * Lịch sử giá đi từ giá cách đây 6 tháng tới giá hiện tại, dao động nhẹ (±2%) cố định theo id.
 * @param trend % thay đổi so với tháng đầu: 0.25 = tăng 25%, -0.1 = giảm 10%.
 */
export function trendHistory(id: string, currentVnd: number, trend: number): PricePoint[] {
  const last = HISTORY_MONTHS.length - 1;
  const start = 1 / (1 + trend);
  const seed = hash(id);
  const ratios = HISTORY_MONTHS.map((_, index) => {
    if (index === 0) return start;
    if (index === last) return 1;
    const wobble = (((seed >>> (index * 4)) & 15) - 7.5) / 375;
    return start + ((1 - start) * index) / last + wobble;
  });
  return history(currentVnd, ratios);
}

export function listing(id: string, condition: CardCondition | null, priceVnd: number, stock: number): Listing {
  return { id, condition, priceVnd, stock };
}

/** Giá mỗi tình trạng so với giá NM (mức chênh thường gặp ở các shop thẻ). */
const CONDITION_PRICE_RATIO: Record<CardCondition, number> = {
  NM: 1,
  LP: 0.85,
  MP: 0.7,
  HP: 0.5,
  DMG: 0.3,
};

/** Số lượng tồn theo tình trạng; tình trạng không ghi là shop không bán. Ghi 0 là đã bán hết. */
export type StockByCondition = Partial<Record<CardCondition, number>>;

export function conditionListings(cardId: string, nmPriceVnd: number, stock: StockByCondition): Listing[] {
  return CARD_CONDITIONS.filter((condition) => stock[condition] !== undefined).map((condition) =>
    listing(
      `l-${cardId}-${condition.toLowerCase()}`,
      condition,
      roundPrice(nmPriceVnd * CONDITION_PRICE_RATIO[condition]),
      stock[condition] ?? 0,
    ),
  );
}

type CardSeed = Omit<
  Card,
  "imageUrl" | "grade" | "preorderReleaseDate" | "firstEdition" | "finish" | "priceHistory"
> &
  Partial<Pick<Card, "grade" | "preorderReleaseDate" | "firstEdition" | "finish" | "priceHistory">>;

/** Một sản phẩm viết đầy đủ (giá và tồn kho từng tình trạng ghi tay). */
export function card(seed: CardSeed): Card {
  return {
    imageUrl: null,
    grade: null,
    preorderReleaseDate: null,
    firstEdition: false,
    finish: "normal",
    priceHistory: [],
    ...seed,
  };
}

export interface SetInfo {
  game: GameCode;
  code: string;
  name: string;
  /** Ngôn ngữ mặc định của cả set (bản Nhật có mã set riêng). */
  language?: CardLanguage;
}

export interface SingleSeed {
  id: string;
  name: string;
  number: string;
  rarity: string;
  /** Giá NM; các tình trạng khác tính theo tỉ lệ. */
  priceVnd: number;
  stock: StockByCondition;
  /** Màu tạm để vẽ mặt thẻ: [màu trên, màu dưới]. */
  art: [string, string];
  /** % thay đổi giá trong 6 tháng (0.2 = tăng 20%). */
  trend?: number;
  finish?: CardFinish;
  language?: CardLanguage;
  firstEdition?: boolean;
  /** Các bản in của cùng một lá dùng chung giá trị này; mặc định là id. */
  printGroup?: string;
  /** Ngày nhập hàng, YYYY-MM-DD. */
  createdAt: string;
}

export function singles(set: SetInfo, seeds: SingleSeed[]): Card[] {
  return seeds.map((seed) =>
    card({
      id: seed.id,
      game: set.game,
      productType: "single",
      name: seed.name,
      setCode: set.code,
      setName: set.name,
      number: seed.number,
      rarity: seed.rarity,
      language: seed.language ?? set.language ?? "EN",
      finish: seed.finish ?? "normal",
      firstEdition: seed.firstEdition ?? false,
      printGroup: seed.printGroup ?? seed.id,
      art: { from: seed.art[0], to: seed.art[1] },
      priceHistory: trendHistory(seed.id, seed.priceVnd, seed.trend ?? 0),
      listings: conditionListings(seed.id, seed.priceVnd, seed.stock),
      createdAt: new Date(seed.createdAt),
    }),
  );
}

export interface GradedSeed {
  id: string;
  company: GradingCompany;
  score: string;
  certNumber: string;
  priceVnd: number;
  /** Mỗi slab là một món riêng: mặc định còn 1, ghi 0 là đã bán. */
  stock?: number;
  trend?: number;
  firstEdition?: boolean;
  createdAt: string;
}

/** Thẻ đã chấm điểm của một lá có sẵn (cùng tên, set, số, màu; chung printGroup). */
export function gradedOf(base: Card, seed: GradedSeed): Card {
  return {
    ...base,
    id: seed.id,
    productType: "graded",
    firstEdition: seed.firstEdition ?? base.firstEdition,
    grade: { company: seed.company, score: seed.score, certNumber: seed.certNumber },
    priceHistory: trendHistory(seed.id, seed.priceVnd, seed.trend ?? 0),
    listings: [listing(`l-${seed.id}`, null, seed.priceVnd, seed.stock ?? 1)],
    createdAt: new Date(seed.createdAt),
  };
}

export interface SealedSeed {
  id: string;
  name: string;
  /** Loại hộp: Booster Box, Elite Trainer Box... (hiện ở ô "Độ hiếm" của hàng seal). */
  kind: string;
  priceVnd: number;
  stock: number;
  art: [string, string];
  trend?: number;
  language?: CardLanguage;
  /** Hàng pre-order: ngày phát hành YYYY-MM-DD. */
  preorderReleaseDate?: string;
  createdAt: string;
}

export function sealed(set: SetInfo, seeds: SealedSeed[]): Card[] {
  return seeds.map((seed) =>
    card({
      id: seed.id,
      game: set.game,
      productType: "sealed",
      name: seed.name,
      setCode: set.code,
      setName: set.name,
      number: "",
      rarity: seed.kind,
      language: seed.language ?? set.language ?? "EN",
      printGroup: seed.id,
      art: { from: seed.art[0], to: seed.art[1] },
      preorderReleaseDate: seed.preorderReleaseDate ?? null,
      // Hàng chưa phát hành thì chưa có lịch sử giá.
      priceHistory: seed.preorderReleaseDate ? [] : trendHistory(seed.id, seed.priceVnd, seed.trend ?? 0),
      listings: [listing(`l-${seed.id}`, null, seed.priceVnd, seed.stock)],
      createdAt: new Date(seed.createdAt),
    }),
  );
}

export interface AccessorySeed {
  id: string;
  name: string;
  /** Mã nhóm phụ kiện (SLV, TPL, BND, PMT, DBX...): quyết định hình vẽ tạm. */
  code: string;
  /** Tên nhóm phụ kiện hiển thị. */
  kind: string;
  priceVnd: number;
  stock: number;
  art: [string, string];
  createdAt: string;
}

export function accessory(seed: AccessorySeed): Card {
  return card({
    id: seed.id,
    game: null,
    productType: "accessory",
    name: seed.name,
    setCode: seed.code,
    setName: seed.kind,
    number: "",
    rarity: "Phụ kiện",
    language: "EN",
    printGroup: seed.id,
    art: { from: seed.art[0], to: seed.art[1] },
    listings: [listing(`l-${seed.id}`, null, seed.priceVnd, seed.stock)],
    createdAt: new Date(seed.createdAt),
  });
}

/** Lấy một lá theo id trong danh sách vừa dựng; sai id thì báo lỗi ngay khi tải dữ liệu. */
export function pick(cards: Card[], id: string): Card {
  const found = cards.find((item) => item.id === id);
  if (!found) throw new Error(`Dữ liệu mẫu: không có thẻ ${id}`);
  return found;
}
