import type { Card } from "@/models/card.model";

import { card, gradedOf, history, listing, pick, sealed, singles, type SetInfo } from "./builders";

// Yu-Gi-Oh!: thẻ cổ (LOB, MRD) phần lớn đã qua sử dụng nên có đủ tình trạng LP–DMG; thẻ meta bản mới.
// Tên thẻ, số thứ tự, giá, tồn kho và số chứng nhận là dữ liệu mẫu.

const LOB: SetInfo = { game: "yugioh", code: "LOB", name: "Legend of Blue Eyes White Dragon" };
const MRD: SetInfo = { game: "yugioh", code: "MRD", name: "Metal Raiders" };
const MACR: SetInfo = { game: "yugioh", code: "MACR", name: "Maximum Crisis" };
const RA01: SetInfo = { game: "yugioh", code: "RA01", name: "25th Anniversary Rarity Collection" };
const QCCU: SetInfo = { game: "yugioh", code: "QCCU", name: "Quarter Century Chronicle side:Unity", language: "JP" };
const RA02: SetInfo = { game: "yugioh", code: "RA02", name: "25th Anniversary Rarity Collection II" };

const ORIGINAL: Card[] = [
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
];

const SINGLES: Card[] = [
  ...singles(LOB, [
    { id: "ygo-lob-070", name: "Red-Eyes B. Dragon", number: "LOB-070", rarity: "Ultra Rare", priceVnd: 1_700_000, stock: { LP: 1, MP: 2, DMG: 1 }, art: ["#E0473A", "#2A0A0A"], trend: 0.05, finish: "holo", printGroup: "red-eyes-lob", createdAt: "2026-11-09" },
    { id: "ygo-lob-124", name: "Exodia the Forbidden One", number: "LOB-124", rarity: "Ultra Rare", priceVnd: 2_500_000, stock: { LP: 1, HP: 1 }, art: ["#F2C14E", "#6B3A0A"], trend: 0.03, finish: "holo", createdAt: "2026-10-26" },
    { id: "ygo-lob-006", name: "Gaia The Fierce Knight", number: "LOB-006", rarity: "Ultra Rare", priceVnd: 480_000, stock: { NM: 1, LP: 2, MP: 1 }, art: ["#7E9BD8", "#2B2B5E"], finish: "holo", createdAt: "2026-10-26" },
    { id: "ygo-lob-119", name: "Pot of Greed", number: "LOB-119", rarity: "Rare", priceVnd: 160_000, stock: { LP: 3, MP: 4, HP: 2 }, art: ["#7ACF6E", "#24561E"], createdAt: "2026-10-02" },
    { id: "ygo-lob-118", name: "Monster Reborn", number: "LOB-118", rarity: "Ultra Rare", priceVnd: 350_000, stock: { LP: 2, MP: 1 }, art: ["#B8E1A8", "#2F6B4E"], finish: "holo", createdAt: "2026-10-02" },
  ]),
  ...singles(MRD, [
    { id: "ygo-mrd-138", name: "Mirror Force", number: "MRD-138", rarity: "Ultra Rare", priceVnd: 650_000, stock: { LP: 1, MP: 3 }, art: ["#C4E3F5", "#5A3A8F"], trend: -0.05, finish: "holo", createdAt: "2026-10-14" },
  ]),
  ...singles(MACR, [
    { id: "ygo-macr-036", name: "Ash Blossom & Joyous Spring", number: "MACR-EN036", rarity: "Secret Rare", priceVnd: 520_000, stock: { NM: 2, LP: 2 }, art: ["#FFD1DC", "#B4536B"], trend: -0.18, finish: "holo", printGroup: "ash-blossom", createdAt: "2026-11-01" },
  ]),
  ...singles(RA01, [
    { id: "ygo-ra01-008-qcsr", name: "Ash Blossom & Joyous Spring", number: "RA01-EN008", rarity: "Quarter Century Secret Rare", priceVnd: 1_250_000, stock: { NM: 1 }, art: ["#FFE1EA", "#C75F7C"], trend: -0.09, finish: "holo", printGroup: "ash-blossom", createdAt: "2026-11-24" },
    { id: "ygo-ra01-008-sr", name: "Ash Blossom & Joyous Spring", number: "RA01-EN008", rarity: "Super Rare", priceVnd: 28_000, stock: { NM: 16, LP: 4 }, art: ["#FFD9E3", "#A84B66"], finish: "holo", printGroup: "ash-blossom", createdAt: "2026-10-16" },
    { id: "ygo-ra01-054", name: "Accesscode Talker", number: "RA01-EN054", rarity: "Platinum Secret Rare", priceVnd: 680_000, stock: { NM: 2 }, art: ["#9FE8FF", "#103A5C"], trend: 0.04, finish: "holo", createdAt: "2026-11-24" },
  ]),
  ...singles(QCCU, [
    { id: "ygo-qccu-001-jp", name: "Blue-Eyes White Dragon", number: "QCCU-JP001", rarity: "Quarter Century Secret Rare", priceVnd: 3_400_000, stock: { NM: 1 }, art: ["#B5E4FF", "#1A3270"], trend: 0.13, finish: "holo", printGroup: "blue-eyes-lob", createdAt: "2026-12-02" },
    { id: "ygo-qccu-005-jp", name: "Dark Magician Girl", number: "QCCU-JP005", rarity: "Quarter Century Secret Rare", priceVnd: 2_800_000, stock: { NM: 1, LP: 1 }, art: ["#FFC4E1", "#4A2A8F"], trend: 0.21, finish: "holo", createdAt: "2026-12-02" },
  ]),
];

const GRADED: Card[] = [
  gradedOf(pick(ORIGINAL, "ygo-lob-001"), { id: "ygo-lob-001-psa7", company: "PSA", score: "7", certNumber: "55018273", priceVnd: 18_000_000, firstEdition: true, trend: 0.04, createdAt: "2026-11-27" }),
  gradedOf(pick(SINGLES, "ygo-macr-036"), { id: "ygo-macr-036-psa10", company: "PSA", score: "10", certNumber: "81266530", priceVnd: 2_200_000, firstEdition: true, trend: -0.07, createdAt: "2026-11-12" }),
  gradedOf(pick(SINGLES, "ygo-lob-070"), { id: "ygo-lob-070-cgc85", company: "CGC", score: "8.5", certNumber: "3982114027", priceVnd: 7_400_000, stock: 0, firstEdition: true, trend: 0.02, createdAt: "2026-10-29" }),
];

const SEALED: Card[] = [
  ...sealed(RA02, [
    { id: "ygo-ra02-booster-box", name: "25th Anniversary Rarity Collection II Booster Box", kind: "Booster Box", priceVnd: 2_150_000, stock: 3, art: ["#C9A227", "#1C1C1C"], trend: -0.06, createdAt: "2026-11-07" },
  ]),
  ...sealed(LOB, [
    { id: "ygo-lob-25th-booster-box", name: "Legend of Blue Eyes 25th Anniversary Booster Box", kind: "Booster Box", priceVnd: 1_850_000, stock: 5, art: ["#5CA8F0", "#0F1F4A"], trend: 0.03, createdAt: "2026-10-21" },
  ]),
];

export const YUGIOH_CARDS: Card[] = [...ORIGINAL, ...SINGLES, ...GRADED, ...SEALED];
