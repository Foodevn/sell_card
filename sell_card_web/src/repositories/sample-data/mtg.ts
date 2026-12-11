import type { Card } from "@/models/card.model";

import { card, gradedOf, history, listing, pick, sealed, singles, type SetInfo } from "./builders";

// Magic: The Gathering: thẻ chơi Modern/Commander giá mềm và thẻ hiếm; bản foil ghi finish "holo".
// Tên thẻ, số thứ tự, giá, tồn kho và số chứng nhận là dữ liệu mẫu.

const LTR: SetInfo = { game: "mtg", code: "LTR", name: "The Lord of the Rings: Tales of Middle-earth" };
const MH2: SetInfo = { game: "mtg", code: "MH2", name: "Modern Horizons 2" };
const MH3: SetInfo = { game: "mtg", code: "MH3", name: "Modern Horizons 3" };
const NEO: SetInfo = { game: "mtg", code: "NEO", name: "Kamigawa: Neon Dynasty" };
const DMU: SetInfo = { game: "mtg", code: "DMU", name: "Dominaria United" };
const STA: SetInfo = { game: "mtg", code: "STA", name: "Strixhaven Mystical Archive" };
const C21: SetInfo = { game: "mtg", code: "C21", name: "Commander 2021" };
const M10: SetInfo = { game: "mtg", code: "M10", name: "Magic 2010" };
const BLB: SetInfo = { game: "mtg", code: "BLB", name: "Bloomburrow" };

const ORIGINAL: Card[] = [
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
];

const SINGLES: Card[] = [
  ...singles(LTR, [
    { id: "mtg-ltr-246", name: "The One Ring", number: "246", rarity: "Mythic Rare", priceVnd: 1_750_000, stock: { NM: 2, LP: 1 }, art: ["#F5D77A", "#6B4A12"], trend: -0.2, createdAt: "2026-11-14" },
    { id: "mtg-ltr-103", name: "Orcish Bowmasters", number: "103", rarity: "Rare", priceVnd: 720_000, stock: { NM: 3, LP: 2 }, art: ["#8F9A6B", "#2B2A1A"], trend: -0.1, createdAt: "2026-11-14" },
  ]),
  ...singles(MH2, [
    { id: "mtg-mh2-138", name: "Ragavan, Nimble Pilferer", number: "138", rarity: "Mythic Rare", priceVnd: 1_400_000, stock: { NM: 1, LP: 2 }, art: ["#FF9A5C", "#7A2A0F"], trend: -0.08, printGroup: "ragavan-mh2", createdAt: "2026-11-03" },
    { id: "mtg-mh2-267", name: "Counterspell", number: "267", rarity: "Uncommon", priceVnd: 22_000, stock: { NM: 14, LP: 6 }, art: ["#8EC5FF", "#1D3E7A"], createdAt: "2026-10-07" },
    { id: "mtg-mh2-032", name: "Solitude", number: "32", rarity: "Mythic Rare", priceVnd: 690_000, stock: { NM: 2 }, art: ["#F5F2E6", "#8A7A4A"], trend: 0.05, createdAt: "2026-11-03" },
  ]),
  ...singles(MH3, [
    { id: "mtg-mh3-199", name: "Psychic Frog", number: "199", rarity: "Rare", priceVnd: 290_000, stock: { NM: 4, LP: 1 }, art: ["#6BC4B8", "#203A5C"], trend: -0.15, createdAt: "2026-10-24" },
    { id: "mtg-mh3-038", name: "Ocelot Pride", number: "38", rarity: "Mythic Rare", priceVnd: 980_000, stock: { NM: 1, LP: 1 }, art: ["#FFE7B0", "#9A7A3A"], trend: 0.24, createdAt: "2026-11-29" },
  ]),
  ...singles(NEO, [
    { id: "mtg-neo-141", name: "Fable of the Mirror-Breaker", number: "141", rarity: "Rare", priceVnd: 460_000, stock: { NM: 2, LP: 3 }, art: ["#FF7A6B", "#4A1A3A"], trend: -0.03, createdAt: "2026-10-17" },
  ]),
  ...singles(DMU, [
    { id: "mtg-dmu-168", name: "Llanowar Elves", number: "168", rarity: "Common", priceVnd: 6_000, stock: { NM: 40, LP: 12 }, art: ["#9BD67A", "#2A5A1E"], createdAt: "2026-09-30" },
  ]),
  ...singles(STA, [
    { id: "mtg-sta-010", name: "Swords to Plowshares", number: "10", rarity: "Uncommon", priceVnd: 75_000, stock: { NM: 8, LP: 3 }, art: ["#FFF1C2", "#B08A2E"], printGroup: "swords-sta", createdAt: "2026-10-09" },
    { id: "mtg-sta-010-jp", name: "Swords to Plowshares", number: "10", rarity: "Uncommon", priceVnd: 340_000, stock: { NM: 2 }, art: ["#F5E3A8", "#6B4A12"], trend: 0.06, language: "JP", finish: "holo", printGroup: "swords-sta", createdAt: "2026-11-15" },
    { id: "mtg-sta-042", name: "Lightning Bolt", number: "42", rarity: "Rare", priceVnd: 120_000, stock: { NM: 5, LP: 2 }, art: ["#FFC27A", "#A3300F"], printGroup: "lightning-bolt-m10", createdAt: "2026-10-09" },
  ]),
  ...singles(C21, [
    { id: "mtg-c21-263", name: "Sol Ring", number: "263", rarity: "Uncommon", priceVnd: 40_000, stock: { NM: 18, LP: 6, MP: 2 }, art: ["#D9D9D9", "#5A5A5A"], createdAt: "2026-09-30" },
  ]),
];

const GRADED: Card[] = [
  gradedOf(pick(SINGLES, "mtg-mh2-138"), { id: "mtg-mh2-138-psa10", company: "PSA", score: "10", certNumber: "79032255", priceVnd: 4_600_000, trend: -0.04, createdAt: "2026-11-22" }),
  gradedOf(pick(ORIGINAL, "mtg-m10-146"), { id: "mtg-m10-146-cgc95", company: "CGC", score: "9.5", certNumber: "4011205883", priceVnd: 480_000, createdAt: "2026-10-31" }),
];

const SEALED: Card[] = [
  ...sealed(BLB, [
    { id: "mtg-blb-play-booster-box", name: "Bloomburrow Play Booster Box", kind: "Play Booster Box", priceVnd: 3_650_000, stock: 3, art: ["#9BD67A", "#3A6B2A"], trend: -0.05, createdAt: "2026-11-08" },
  ]),
  ...sealed(MH3, [
    { id: "mtg-mh3-collector-box", name: "Modern Horizons 3 Collector Booster Box", kind: "Collector Booster Box", priceVnd: 9_400_000, stock: 1, art: ["#6B4AE8", "#120A33"], trend: 0.08, createdAt: "2026-11-19" },
  ]),
  ...sealed(M10, [
    { id: "mtg-m10-booster-pack", name: "Magic 2010 Booster Pack", kind: "Booster Pack", priceVnd: 1_100_000, stock: 2, art: ["#E8A33A", "#3A1A0A"], trend: 0.12, createdAt: "2026-10-13" },
  ]),
];

export const MTG_CARDS: Card[] = [...ORIGINAL, ...SINGLES, ...GRADED, ...SEALED];
