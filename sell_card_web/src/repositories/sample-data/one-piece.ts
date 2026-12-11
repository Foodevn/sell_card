import type { Card } from "@/models/card.model";

import { card, gradedOf, history, listing, pick, sealed, singles, type SetInfo } from "./builders";

// One Piece Card Game: bản EN, JP và CN dùng chung mã set (OP01...) nên chung một mục lọc set.
// Tên thẻ, số thứ tự, giá, tồn kho và số chứng nhận là dữ liệu mẫu.

const OP01: SetInfo = { game: "one-piece", code: "OP01", name: "Romance Dawn" };
const OP05: SetInfo = { game: "one-piece", code: "OP05", name: "Awakening of the New Era" };
const OP06: SetInfo = { game: "one-piece", code: "OP06", name: "Wings of the Captain" };
const OP07: SetInfo = { game: "one-piece", code: "OP07", name: "500 Years in the Future" };
const OP09: SetInfo = { game: "one-piece", code: "OP09", name: "Emperors in the New World" };
const ST01: SetInfo = { game: "one-piece", code: "ST01", name: "Straw Hat Crew" };

const ORIGINAL: Card[] = [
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
];

const SINGLES: Card[] = [
  ...singles(OP01, [
    { id: "op-op01-001", name: "Roronoa Zoro", number: "OP01-001", rarity: "Leader", priceVnd: 60_000, stock: { NM: 8, LP: 2 }, art: ["#5ACB86", "#1B4D2E"], createdAt: "2026-10-12" },
    { id: "op-op01-047", name: "Trafalgar Law", number: "OP01-047", rarity: "Super Rare", priceVnd: 190_000, stock: { NM: 3, LP: 2 }, art: ["#F2E35C", "#1F3A70"], trend: -0.08, finish: "holo", createdAt: "2026-10-20" },
    { id: "op-op01-016", name: "Nami", number: "OP01-016", rarity: "Rare", priceVnd: 35_000, stock: { NM: 10, LP: 4 }, art: ["#FFB066", "#2F6FB0"], createdAt: "2026-10-12" },
    { id: "op-op01-094", name: "Kaido", number: "OP01-094", rarity: "Super Rare", priceVnd: 260_000, stock: { NM: 2 }, art: ["#B89AE6", "#3A1F66"], finish: "holo", createdAt: "2026-11-04" },
    { id: "op-op01-121", name: "Yamato", number: "OP01-121", rarity: "Secret Rare", priceVnd: 1_300_000, stock: { NM: 1, LP: 1 }, art: ["#E8F2FF", "#3D6FA8"], trend: 0.06, finish: "holo", createdAt: "2026-11-17" },
    { id: "op-op01-004", name: "Usopp", number: "OP01-004", rarity: "Uncommon", priceVnd: 8_000, stock: { NM: 20, LP: 8 }, art: ["#FFD08A", "#8A5A22"], createdAt: "2026-09-28" },
    { id: "op-op01-015", name: "Tony Tony.Chopper", number: "OP01-015", rarity: "Common", priceVnd: 5_000, stock: { NM: 32, LP: 10, MP: 3 }, art: ["#FFC2D1", "#A3405C"], createdAt: "2026-09-28" },
    { id: "op-op01-120-cn", name: "Shanks", number: "OP01-120", rarity: "Secret Rare", priceVnd: 950_000, stock: { NM: 2 }, art: ["#EA5A4F", "#4A110D"], trend: 0.04, finish: "holo", language: "CN", printGroup: "shanks-op01-120", createdAt: "2026-11-25" },
  ]),
  ...singles(OP05, [
    { id: "op-op05-119", name: "Monkey.D.Luffy", number: "OP05-119", rarity: "Secret Rare", priceVnd: 6_600_000, stock: { NM: 1, LP: 1 }, art: ["#FFFFFF", "#9A8CF0"], trend: 0.14, finish: "holo", printGroup: "luffy-op05-119", createdAt: "2026-12-07" },
    { id: "op-op05-119-jp", name: "Monkey.D.Luffy", number: "OP05-119", rarity: "Secret Rare", priceVnd: 5_300_000, stock: { NM: 2 }, art: ["#F7F7FF", "#7F70E0"], trend: 0.1, finish: "holo", language: "JP", printGroup: "luffy-op05-119", createdAt: "2026-12-03" },
    { id: "op-op05-119-cn", name: "Monkey.D.Luffy", number: "OP05-119", rarity: "Secret Rare", priceVnd: 2_450_000, stock: { NM: 1 }, art: ["#F2F0FF", "#6A5BC9"], trend: 0.08, finish: "holo", language: "CN", printGroup: "luffy-op05-119", createdAt: "2026-11-26" },
    { id: "op-op05-060", name: "Monkey.D.Luffy", number: "OP05-060", rarity: "Leader", priceVnd: 45_000, stock: { NM: 7, LP: 3 }, art: ["#B45CE0", "#3D1660"], createdAt: "2026-10-18" },
  ]),
  ...singles(OP06, [
    { id: "op-op06-118", name: "Roronoa Zoro", number: "OP06-118", rarity: "Secret Rare", priceVnd: 3_800_000, stock: { NM: 1 }, art: ["#2E8B57", "#0B2415"], trend: -0.11, finish: "holo", createdAt: "2026-11-13" },
    { id: "op-op06-022", name: "Yamato", number: "OP06-022", rarity: "Leader", priceVnd: 55_000, stock: { NM: 5 }, art: ["#8FD3FF", "#2A5A8F"], createdAt: "2026-10-18" },
  ]),
  ...singles(OP07, [
    { id: "op-op07-051", name: "Boa Hancock", number: "OP07-051", rarity: "Super Rare", priceVnd: 470_000, stock: { NM: 3, LP: 1 }, art: ["#FF8FC2", "#7A1F55"], trend: 0.07, finish: "holo", createdAt: "2026-11-20" },
  ]),
  ...singles(OP09, [
    { id: "op-op09-001", name: "Shanks", number: "OP09-001", rarity: "Leader", priceVnd: 70_000, stock: { NM: 6 }, art: ["#E35D4F", "#2A0E0B"], createdAt: "2026-11-06" },
    { id: "op-op09-118", name: "Gol.D.Roger", number: "OP09-118", rarity: "Secret Rare", priceVnd: 4_100_000, stock: { NM: 1, LP: 0 }, art: ["#F5D36B", "#6B1F1A"], trend: 0.19, finish: "holo", createdAt: "2026-12-05" },
  ]),
];

const GRADED: Card[] = [
  gradedOf(pick(SINGLES, "op-op05-119"), { id: "op-op05-119-psa10", company: "PSA", score: "10", certNumber: "88406192", priceVnd: 18_500_000, trend: 0.17, createdAt: "2026-12-06" }),
  gradedOf(pick(ORIGINAL, "op-op01-120"), { id: "op-op01-120-bgs95", company: "BGS", score: "9.5", certNumber: "0012764405", priceVnd: 6_200_000, trend: 0.05, createdAt: "2026-11-21" }),
];

const SEALED: Card[] = [
  ...sealed(OP09, [
    { id: "op-op09-booster-box-jp", name: "Emperors in the New World Booster Box (JP)", kind: "Booster Box", priceVnd: 2_650_000, stock: 4, art: ["#D8312B", "#1A1A2E"], trend: 0.12, language: "JP", createdAt: "2026-11-28" },
  ]),
  ...sealed(OP07, [
    { id: "op-op07-booster-box", name: "500 Years in the Future Booster Box", kind: "Booster Box", priceVnd: 2_900_000, stock: 2, art: ["#3FB6E8", "#14215C"], trend: 0.08, createdAt: "2026-11-10" },
  ]),
  ...sealed(OP05, [
    { id: "op-op05-booster-pack-jp", name: "Awakening of the New Era Booster Pack (JP)", kind: "Booster Pack", priceVnd: 110_000, stock: 0, art: ["#8F6BE8", "#1E1240"], trend: 0.3, language: "JP", createdAt: "2026-10-08" },
  ]),
  ...sealed(ST01, [
    { id: "op-st01-starter-deck", name: "Straw Hat Crew Starter Deck", kind: "Starter Deck", priceVnd: 290_000, stock: 12, art: ["#E8473A", "#F2C94C"], createdAt: "2026-09-25" },
  ]),
];

export const ONE_PIECE_CARDS: Card[] = [...ORIGINAL, ...SINGLES, ...GRADED, ...SEALED];
