import "server-only";

import type { CardCondition } from "@/constants/card-conditions";
import type { GameCode } from "@/constants/games";
import type { CardLanguage, ProductType } from "@/constants/products";
import type { Card, Listing, PricePoint } from "@/models/card.model";

// Repository: tầng DUY NHẤT được truy cập database.
// Hiện dùng dữ liệu mẫu trong bộ nhớ; khi có Supabase chỉ cần sửa thân các hàm bên dưới,
// service / controller / UI không phải đổi.
// Tên thẻ, số thứ tự, giá và tồn kho dưới đây là dữ liệu mẫu.

const HISTORY_MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

/** Lịch sử giá 6 tháng gần nhất, tính từ giá hiện tại và % thay đổi của từng tháng so với hiện tại. */
function history(currentVnd: number, ratios: number[]): PricePoint[] {
  return HISTORY_MONTHS.map((month, index) => ({
    month,
    priceVnd: Math.round((currentVnd * (ratios[index] ?? 1)) / 10_000) * 10_000,
  }));
}

function listing(id: string, condition: CardCondition | null, priceVnd: number, stock: number): Listing {
  return { id, condition, priceVnd, stock };
}

type CardSeed = Omit<
  Card,
  "imageUrl" | "grade" | "preorderReleaseDate" | "firstEdition" | "finish" | "priceHistory"
> &
  Partial<Pick<Card, "grade" | "preorderReleaseDate" | "firstEdition" | "finish" | "priceHistory">>;

function card(seed: CardSeed): Card {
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

const SAMPLE_CARDS: Card[] = [
  card({
    id: "pkm-sv08-238",
    game: "pokemon",
    productType: "single",
    name: "Pikachu ex",
    setCode: "SV08",
    setName: "Surging Sparks",
    number: "238/191",
    rarity: "Special Illustration Rare",
    language: "EN",
    finish: "holo",
    printGroup: "pikachu-ex-sv08",
    art: { from: "#FFD84A", to: "#E07A00" },
    priceHistory: history(3_500_000, [0.78, 0.84, 0.9, 0.95, 1.02, 1]),
    listings: [
      listing("l-pkm-sv08-238-nm", "NM", 3_500_000, 2),
      listing("l-pkm-sv08-238-lp", "LP", 2_900_000, 1),
      listing("l-pkm-sv08-238-mp", "MP", 2_400_000, 0),
    ],
    createdAt: new Date("2026-12-08"),
  }),
  card({
    id: "pkm-sv8-132-jp",
    game: "pokemon",
    productType: "single",
    name: "Pikachu ex",
    setCode: "SV8",
    setName: "Super Electric Breaker",
    number: "132/106",
    rarity: "Special Illustration Rare",
    language: "JP",
    finish: "holo",
    printGroup: "pikachu-ex-sv08",
    art: { from: "#FFE27A", to: "#C96A00" },
    priceHistory: history(2_600_000, [0.92, 0.95, 0.97, 1.01, 1.03, 1]),
    listings: [listing("l-pkm-sv8-132-nm", "NM", 2_600_000, 3)],
    createdAt: new Date("2026-12-05"),
  }),
  card({
    id: "pkm-obf-223",
    game: "pokemon",
    productType: "single",
    name: "Charizard ex",
    setCode: "OBF",
    setName: "Obsidian Flames",
    number: "223/197",
    rarity: "Special Illustration Rare",
    language: "EN",
    finish: "holo",
    printGroup: "charizard-ex-obf",
    art: { from: "#FF8A3D", to: "#9A2A0A" },
    priceHistory: history(4_200_000, [1.12, 1.08, 1.05, 1.0, 0.97, 1]),
    listings: [
      listing("l-pkm-obf-223-nm", "NM", 4_200_000, 1),
      listing("l-pkm-obf-223-lp", "LP", 3_600_000, 2),
    ],
    createdAt: new Date("2026-11-28"),
  }),
  card({
    id: "pkm-obf-223-psa10",
    game: "pokemon",
    productType: "graded",
    name: "Charizard ex",
    setCode: "OBF",
    setName: "Obsidian Flames",
    number: "223/197",
    rarity: "Special Illustration Rare",
    language: "EN",
    finish: "holo",
    printGroup: "charizard-ex-obf",
    art: { from: "#FF8A3D", to: "#9A2A0A" },
    grade: { company: "PSA", score: "10", certNumber: "84213307" },
    priceHistory: history(12_500_000, [0.9, 0.93, 0.96, 0.98, 1.01, 1]),
    listings: [listing("l-pkm-obf-223-psa10", null, 12_500_000, 1)],
    createdAt: new Date("2026-12-07"),
  }),
  card({
    id: "pkm-evs-215",
    game: "pokemon",
    productType: "single",
    name: "Umbreon VMAX",
    setCode: "EVS",
    setName: "Evolving Skies",
    number: "215/203",
    rarity: "Alternate Art",
    language: "EN",
    finish: "holo",
    printGroup: "umbreon-vmax-evs",
    art: { from: "#3B4A7A", to: "#0E1330" },
    priceHistory: history(42_000_000, [0.86, 0.9, 0.94, 0.97, 0.99, 1]),
    listings: [
      listing("l-pkm-evs-215-nm", "NM", 42_000_000, 1),
      listing("l-pkm-evs-215-lp", "LP", 35_000_000, 0),
    ],
    createdAt: new Date("2026-11-20"),
  }),
  card({
    id: "op-op01-024",
    game: "one-piece",
    productType: "single",
    name: "Monkey.D.Luffy",
    setCode: "OP01",
    setName: "Romance Dawn",
    number: "OP01-024",
    rarity: "Super Rare",
    language: "EN",
    finish: "holo",
    printGroup: "luffy-op01-024",
    art: { from: "#FF5A4E", to: "#8E1A14" },
    priceHistory: history(1_450_000, [0.95, 0.97, 1, 1.02, 1.01, 1]),
    listings: [
      listing("l-op-op01-024-nm", "NM", 1_450_000, 0),
      listing("l-op-op01-024-lp", "LP", 1_200_000, 0),
    ],
    createdAt: new Date("2026-11-30"),
  }),
  card({
    id: "op-op01-025",
    game: "one-piece",
    productType: "single",
    name: "Roronoa Zoro",
    setCode: "OP01",
    setName: "Romance Dawn",
    number: "OP01-025",
    rarity: "Super Rare",
    language: "EN",
    finish: "holo",
    printGroup: "zoro-op01-025",
    art: { from: "#4FBF7A", to: "#14532D" },
    priceHistory: history(650_000, [1.1, 1.05, 1.02, 0.99, 1, 1]),
    listings: [listing("l-op-op01-025-nm", "NM", 650_000, 4)],
    createdAt: new Date("2026-12-02"),
  }),
  card({
    id: "op-op01-120",
    game: "one-piece",
    productType: "single",
    name: "Shanks",
    setCode: "OP01",
    setName: "Romance Dawn",
    number: "OP01-120",
    rarity: "Secret Rare",
    language: "JP",
    finish: "holo",
    printGroup: "shanks-op01-120",
    art: { from: "#E2453A", to: "#3A0D0A" },
    priceHistory: history(2_100_000, [0.88, 0.9, 0.95, 0.98, 1.02, 1]),
    listings: [listing("l-op-op01-120-nm", "NM", 2_100_000, 1)],
    createdAt: new Date("2026-12-06"),
  }),
  card({
    id: "ygo-lob-005",
    game: "yugioh",
    productType: "single",
    name: "Dark Magician",
    setCode: "LOB",
    setName: "Legend of Blue Eyes White Dragon",
    number: "LOB-005",
    rarity: "Ultra Rare",
    language: "EN",
    finish: "holo",
    printGroup: "dark-magician-lob",
    art: { from: "#9A7BFF", to: "#2E1065" },
    priceHistory: history(1_100_000, [0.97, 0.98, 1, 1, 1.01, 1]),
    listings: [
      listing("l-ygo-lob-005-lp", "LP", 1_100_000, 2),
      listing("l-ygo-lob-005-mp", "MP", 850_000, 5),
    ],
    createdAt: new Date("2026-11-18"),
  }),
  card({
    id: "ygo-lob-005-psa8",
    game: "yugioh",
    productType: "graded",
    name: "Dark Magician",
    setCode: "LOB",
    setName: "Legend of Blue Eyes White Dragon",
    number: "LOB-005",
    rarity: "Ultra Rare",
    language: "EN",
    finish: "holo",
    firstEdition: true,
    printGroup: "dark-magician-lob",
    art: { from: "#9A7BFF", to: "#2E1065" },
    grade: { company: "PSA", score: "8", certNumber: "72190544" },
    priceHistory: history(9_800_000, [0.93, 0.95, 0.97, 1, 1.01, 1]),
    listings: [listing("l-ygo-lob-005-psa8", null, 9_800_000, 1)],
    createdAt: new Date("2026-12-04"),
  }),
  card({
    id: "ygo-lob-001",
    game: "yugioh",
    productType: "single",
    name: "Blue-Eyes White Dragon",
    setCode: "LOB",
    setName: "Legend of Blue Eyes White Dragon",
    number: "LOB-001",
    rarity: "Ultra Rare",
    language: "EN",
    finish: "holo",
    printGroup: "blue-eyes-lob",
    art: { from: "#8FD3FF", to: "#1E3A8A" },
    priceHistory: history(1_900_000, [1.04, 1.02, 1, 0.98, 0.99, 1]),
    listings: [
      listing("l-ygo-lob-001-lp", "LP", 1_900_000, 1),
      listing("l-ygo-lob-001-hp", "HP", 950_000, 2),
    ],
    createdAt: new Date("2026-11-15"),
  }),
  card({
    id: "mtg-m10-146",
    game: "mtg",
    productType: "single",
    name: "Lightning Bolt",
    setCode: "M10",
    setName: "Magic 2010",
    number: "146",
    rarity: "Common",
    language: "EN",
    printGroup: "lightning-bolt-m10",
    art: { from: "#FFB15C", to: "#B4380F" },
    priceHistory: history(90_000, [1, 1, 1, 1, 1, 1]),
    listings: [
      listing("l-mtg-m10-146-nm", "NM", 90_000, 12),
      listing("l-mtg-m10-146-lp", "LP", 70_000, 8),
    ],
    createdAt: new Date("2026-11-10"),
  }),
  card({
    id: "mtg-dmu-107",
    game: "mtg",
    productType: "single",
    name: "Sheoldred, the Apocalypse",
    setCode: "DMU",
    setName: "Dominaria United",
    number: "107",
    rarity: "Mythic Rare",
    language: "EN",
    printGroup: "sheoldred-dmu",
    art: { from: "#8C8C8C", to: "#1F1F1F" },
    priceHistory: history(1_800_000, [1.3, 1.22, 1.15, 1.08, 1.03, 1]),
    listings: [listing("l-mtg-dmu-107-nm", "NM", 1_800_000, 2)],
    createdAt: new Date("2026-12-01"),
  }),
  card({
    id: "pkm-sv08-booster-box",
    game: "pokemon",
    productType: "sealed",
    name: "Surging Sparks Booster Box",
    setCode: "SV08",
    setName: "Surging Sparks",
    number: "",
    rarity: "Booster Box",
    language: "EN",
    printGroup: "sv08-booster-box",
    art: { from: "#F2C200", to: "#1D3F8F" },
    priceHistory: history(4_600_000, [0.85, 0.9, 0.94, 0.97, 0.99, 1]),
    listings: [listing("l-pkm-sv08-bb", null, 4_600_000, 3)],
    createdAt: new Date("2026-12-03"),
  }),
  card({
    id: "pkm-pre-etb",
    game: "pokemon",
    productType: "sealed",
    name: "Prismatic Evolutions Elite Trainer Box",
    setCode: "PRE",
    setName: "Prismatic Evolutions",
    number: "",
    rarity: "Elite Trainer Box",
    language: "EN",
    printGroup: "pre-etb",
    art: { from: "#F5A3D8", to: "#5B3FD6" },
    priceHistory: history(2_400_000, [1.2, 1.12, 1.06, 1.02, 1, 1]),
    listings: [listing("l-pkm-pre-etb", null, 2_400_000, 2)],
    createdAt: new Date("2026-11-25"),
  }),
  card({
    id: "pkm-stt-booster-box",
    game: "pokemon",
    productType: "sealed",
    name: "Stellar Tides Booster Box",
    setCode: "STT",
    setName: "Stellar Tides",
    number: "",
    rarity: "Booster Box",
    language: "EN",
    printGroup: "stt-booster-box",
    art: { from: "#4FB3FF", to: "#0F172A" },
    preorderReleaseDate: "2026-12-19",
    listings: [listing("l-pkm-stt-bb", null, 2_890_000, 30)],
    createdAt: new Date("2026-12-09"),
  }),
  card({
    id: "acc-sleeve-matte-100",
    game: null,
    productType: "accessory",
    name: "Sleeve nhám 66×91 mm (100 cái)",
    setCode: "SLV",
    setName: "Sleeve",
    number: "",
    rarity: "Phụ kiện",
    language: "EN",
    printGroup: "acc-sleeve-matte-100",
    art: { from: "#2B2B2B", to: "#111111" },
    listings: [listing("l-acc-sleeve", null, 120_000, 40)],
    createdAt: new Date("2026-11-05"),
  }),
  card({
    id: "acc-toploader-35pt",
    game: null,
    productType: "accessory",
    name: "Toploader 35pt (25 cái)",
    setCode: "TPL",
    setName: "Toploader",
    number: "",
    rarity: "Phụ kiện",
    language: "EN",
    printGroup: "acc-toploader-35pt",
    art: { from: "#DADADA", to: "#9C9C9C" },
    listings: [listing("l-acc-toploader", null, 45_000, 60)],
    createdAt: new Date("2026-11-05"),
  }),
  card({
    id: "acc-binder-9-pocket",
    game: null,
    productType: "accessory",
    name: "Binder 9 ô, chứa 360 thẻ",
    setCode: "BND",
    setName: "Binder",
    number: "",
    rarity: "Phụ kiện",
    language: "EN",
    printGroup: "acc-binder-9-pocket",
    art: { from: "#FF6B1A", to: "#7A2E05" },
    listings: [listing("l-acc-binder", null, 390_000, 6)],
    createdAt: new Date("2026-11-05"),
  }),
];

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
