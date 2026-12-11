import type { Card } from "@/models/card.model";

import { card, gradedOf, history, listing, pick, sealed, singles, type SetInfo } from "./builders";

// Pokémon: thẻ lẻ EN/JP, thẻ đã chấm điểm, hàng nguyên seal và pre-order.
// Tên thẻ, số thứ tự, giá, tồn kho và số chứng nhận là dữ liệu mẫu.

const SV08: SetInfo = { game: "pokemon", code: "SV08", name: "Surging Sparks" };
const PRE: SetInfo = { game: "pokemon", code: "PRE", name: "Prismatic Evolutions" };
const MEW: SetInfo = { game: "pokemon", code: "MEW", name: "151" };
const PAF: SetInfo = { game: "pokemon", code: "PAF", name: "Paldean Fates" };
const TWM: SetInfo = { game: "pokemon", code: "TWM", name: "Twilight Masquerade" };
const EVS: SetInfo = { game: "pokemon", code: "EVS", name: "Evolving Skies" };
const BS: SetInfo = { game: "pokemon", code: "BS", name: "Base Set" };
const SV2A: SetInfo = { game: "pokemon", code: "SV2a", name: "Pokémon Card 151", language: "JP" };
const SV8A: SetInfo = { game: "pokemon", code: "SV8a", name: "Terastal Festival ex", language: "JP" };
const S6A: SetInfo = { game: "pokemon", code: "S6a", name: "Eevee Heroes", language: "JP" };
const STT: SetInfo = { game: "pokemon", code: "STT", name: "Stellar Tides" };

// ---- Sản phẩm có từ bản đầu (giữ nguyên id để giỏ hàng đã lưu vẫn dùng được).

const ORIGINAL: Card[] = [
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
];

// ---- Thẻ lẻ

const SINGLES: Card[] = [
  ...singles(SV08, [
    { id: "pkm-sv08-239", name: "Latias ex", number: "239/191", rarity: "Special Illustration Rare", priceVnd: 1_350_000, stock: { NM: 2, LP: 1 }, art: ["#F7B2C4", "#B4304F"], trend: 0.18, finish: "holo", createdAt: "2026-12-06" },
    { id: "pkm-sv08-242", name: "Alolan Exeggutor ex", number: "242/191", rarity: "Special Illustration Rare", priceVnd: 420_000, stock: { NM: 4 }, art: ["#9BE06A", "#2D6A1E"], trend: -0.12, finish: "holo", createdAt: "2026-11-30" },
    { id: "pkm-sv08-247", name: "Pikachu ex", number: "247/191", rarity: "Hyper Rare", priceVnd: 1_050_000, stock: { NM: 1 }, art: ["#FFE680", "#B8860B"], trend: 0.09, finish: "holo", printGroup: "pikachu-ex-sv08", createdAt: "2026-12-08" },
    { id: "pkm-sv08-057", name: "Pikachu ex", number: "057/191", rarity: "Double Rare", priceVnd: 95_000, stock: { NM: 9, LP: 4 }, art: ["#FFE15C", "#D98A00"], trend: -0.08, finish: "holo", printGroup: "pikachu-ex-sv08", createdAt: "2026-11-12" },
    { id: "pkm-sv08-076", name: "Milotic", number: "076/191", rarity: "Uncommon", priceVnd: 12_000, stock: { NM: 18, LP: 6 }, art: ["#9FD8F5", "#3069A8"], createdAt: "2026-10-22" },
  ]),
  ...singles(PRE, [
    { id: "pkm-pre-161", name: "Umbreon ex", number: "161/131", rarity: "Special Illustration Rare", priceVnd: 24_500_000, stock: { NM: 1, LP: 0 }, art: ["#2D3A66", "#07091A"], trend: 0.34, finish: "holo", printGroup: "umbreon-ex-pre", createdAt: "2026-12-09" },
    { id: "pkm-pre-156", name: "Sylveon ex", number: "156/131", rarity: "Special Illustration Rare", priceVnd: 6_400_000, stock: { NM: 1, LP: 1 }, art: ["#FFC7E3", "#C2477F"], trend: 0.11, finish: "holo", createdAt: "2026-11-27" },
    { id: "pkm-pre-155", name: "Espeon ex", number: "155/131", rarity: "Special Illustration Rare", priceVnd: 8_900_000, stock: { NM: 1 }, art: ["#E4B4FF", "#6B2FA3"], trend: 0.22, finish: "holo", createdAt: "2026-12-02" },
    { id: "pkm-pre-144", name: "Leafeon ex", number: "144/131", rarity: "Special Illustration Rare", priceVnd: 3_900_000, stock: { NM: 0, LP: 1 }, art: ["#C8F29B", "#3E7D2A"], trend: -0.06, finish: "holo", createdAt: "2026-11-14" },
    { id: "pkm-pre-167", name: "Eevee ex", number: "167/131", rarity: "Special Illustration Rare", priceVnd: 2_200_000, stock: { NM: 2 }, art: ["#F3D3A6", "#9A5B22"], trend: 0.05, finish: "holo", createdAt: "2026-11-21" },
    { id: "pkm-pre-074", name: "Eevee", number: "074/131", rarity: "Common", priceVnd: 18_000, stock: { NM: 30, LP: 12, MP: 5 }, art: ["#F5D7A8", "#B06F2E"], finish: "reverse-holo", createdAt: "2026-10-15" },
  ]),
  ...singles(MEW, [
    { id: "pkm-mew-199", name: "Charizard ex", number: "199/165", rarity: "Special Illustration Rare", priceVnd: 3_300_000, stock: { NM: 2, LP: 1 }, art: ["#FF9B4A", "#A12B12"], trend: 0.12, finish: "holo", printGroup: "charizard-ex-151", createdAt: "2026-11-29" },
    { id: "pkm-mew-205", name: "Mew ex", number: "205/165", rarity: "Hyper Rare", priceVnd: 1_150_000, stock: { NM: 3 }, art: ["#FFE9A8", "#B8860B"], trend: -0.05, finish: "holo", createdAt: "2026-11-08" },
    { id: "pkm-mew-201", name: "Alakazam ex", number: "201/165", rarity: "Special Illustration Rare", priceVnd: 1_250_000, stock: { NM: 1, LP: 1 }, art: ["#F2D38A", "#7A4A12"], trend: 0.08, finish: "holo", createdAt: "2026-11-03" },
    { id: "pkm-mew-198", name: "Venusaur ex", number: "198/165", rarity: "Special Illustration Rare", priceVnd: 1_450_000, stock: { NM: 2 }, art: ["#9EE3A0", "#24683A"], trend: 0.04, finish: "holo", createdAt: "2026-10-28" },
    { id: "pkm-mew-200", name: "Blastoise ex", number: "200/165", rarity: "Special Illustration Rare", priceVnd: 1_550_000, stock: { NM: 1, LP: 2 }, art: ["#8CC8FF", "#1F4E9A"], trend: 0.06, finish: "holo", createdAt: "2026-10-28" },
    { id: "pkm-mew-203", name: "Erika's Invitation", number: "203/165", rarity: "Special Illustration Rare", priceVnd: 2_100_000, stock: { NM: 1 }, art: ["#FFC2D9", "#4F8A3A"], trend: 0.15, finish: "holo", createdAt: "2026-11-18" },
    { id: "pkm-mew-166", name: "Bulbasaur", number: "166/165", rarity: "Illustration Rare", priceVnd: 420_000, stock: { NM: 3, LP: 1 }, art: ["#B9EFA5", "#3A8C5C"], trend: 0.16, finish: "holo", createdAt: "2026-11-24" },
    { id: "pkm-mew-150", name: "Mewtwo", number: "150/165", rarity: "Rare", priceVnd: 45_000, stock: { NM: 6, LP: 3 }, art: ["#D9C7F0", "#5C3D8F"], finish: "holo", createdAt: "2026-10-10" },
    { id: "pkm-mew-025", name: "Pikachu", number: "025/165", rarity: "Common", priceVnd: 15_000, stock: { NM: 24, LP: 10, MP: 4 }, art: ["#FFE45C", "#E0A100"], createdAt: "2026-10-10" },
    { id: "pkm-mew-143", name: "Snorlax", number: "143/165", rarity: "Uncommon", priceVnd: 10_000, stock: { NM: 15, LP: 5 }, art: ["#A9C6D9", "#2F4B5E"], createdAt: "2026-10-10" },
  ]),
  ...singles(PAF, [
    { id: "pkm-paf-234", name: "Charizard ex", number: "234/091", rarity: "Special Illustration Rare", priceVnd: 2_750_000, stock: { NM: 1, LP: 1 }, art: ["#3C3C4C", "#B8371A"], trend: -0.04, finish: "holo", createdAt: "2026-11-16" },
    { id: "pkm-paf-232", name: "Mew ex", number: "232/091", rarity: "Special Illustration Rare", priceVnd: 1_650_000, stock: { NM: 2 }, art: ["#FFD1E8", "#9C3F7A"], trend: 0.02, finish: "holo", createdAt: "2026-11-16" },
    { id: "pkm-paf-131", name: "Pikachu", number: "131/091", rarity: "Shiny Rare", priceVnd: 120_000, stock: { NM: 5, LP: 2 }, art: ["#FFF0A6", "#C99A00"], finish: "holo", createdAt: "2026-10-30" },
  ]),
  ...singles(TWM, [
    { id: "pkm-twm-214", name: "Greninja ex", number: "214/167", rarity: "Special Illustration Rare", priceVnd: 2_350_000, stock: { NM: 1, LP: 1 }, art: ["#5DA9E9", "#142A63"], trend: -0.14, finish: "holo", createdAt: "2026-11-05" },
    { id: "pkm-twm-216", name: "Bloodmoon Ursaluna ex", number: "216/167", rarity: "Special Illustration Rare", priceVnd: 780_000, stock: { NM: 2 }, art: ["#C9A06A", "#4A2A12"], trend: -0.1, finish: "holo", createdAt: "2026-10-25" },
  ]),
  ...singles(EVS, [
    { id: "pkm-evs-218", name: "Rayquaza VMAX", number: "218/203", rarity: "Alternate Art", priceVnd: 21_500_000, stock: { NM: 0, LP: 1 }, art: ["#5ED6A8", "#0E3B44"], trend: 0.09, finish: "holo", printGroup: "rayquaza-vmax-evs", createdAt: "2026-11-11" },
    { id: "pkm-evs-212", name: "Sylveon VMAX", number: "212/203", rarity: "Alternate Art", priceVnd: 8_800_000, stock: { NM: 1 }, art: ["#FFD3EA", "#4F79C9"], trend: 0.07, finish: "holo", createdAt: "2026-11-11" },
    { id: "pkm-evs-209", name: "Glaceon VMAX", number: "209/203", rarity: "Alternate Art", priceVnd: 6_200_000, stock: { NM: 1, LP: 1 }, art: ["#C9F0FF", "#3A7BB0"], trend: 0.03, finish: "holo", createdAt: "2026-10-19" },
    { id: "pkm-evs-192", name: "Dragonite V", number: "192/203", rarity: "Alternate Art", priceVnd: 5_400_000, stock: { LP: 1, MP: 1 }, art: ["#FFC870", "#3D74B8"], trend: 0.05, finish: "holo", createdAt: "2026-10-19" },
  ]),
  ...singles(BS, [
    { id: "pkm-bs-002", name: "Blastoise", number: "2/102", rarity: "Holo Rare", priceVnd: 3_600_000, stock: { LP: 1, MP: 2, HP: 1 }, art: ["#7FB2E5", "#24467A"], trend: 0.07, finish: "holo", createdAt: "2026-11-02" },
    { id: "pkm-bs-058", name: "Pikachu", number: "58/102", rarity: "Common", priceVnd: 160_000, stock: { LP: 2, MP: 3, HP: 2, DMG: 1 }, art: ["#FFE45C", "#C98F00"], createdAt: "2026-10-05" },
  ]),
  ...singles(SV2A, [
    { id: "pkm-sv2a-201-jp", name: "Charizard ex", number: "201/165", rarity: "Special Illustration Rare", priceVnd: 2_300_000, stock: { NM: 2 }, art: ["#FFA65C", "#8F2410"], trend: 0.1, finish: "holo", printGroup: "charizard-ex-151", createdAt: "2026-12-01" },
  ]),
  ...singles(SV8A, [
    { id: "pkm-sv8a-217-jp", name: "Umbreon ex", number: "217/187", rarity: "Special Illustration Rare", priceVnd: 13_500_000, stock: { NM: 1 }, art: ["#33406E", "#0A0C1F"], trend: 0.28, finish: "holo", printGroup: "umbreon-ex-pre", createdAt: "2026-12-04" },
  ]),
  ...singles(S6A, [
    { id: "pkm-s6a-095-jp", name: "Umbreon VMAX", number: "095/069", rarity: "Alternate Art", priceVnd: 29_000_000, stock: { NM: 1 }, art: ["#43518A", "#111633"], trend: 0.12, finish: "holo", printGroup: "umbreon-vmax-evs", createdAt: "2026-11-23" },
  ]),
];

// ---- Thẻ đã chấm điểm. Lá gốc không bán lẻ (vd. Charizard Base Set) chỉ dùng để dựng slab.

const [baseCharizard] = singles(BS, [
  { id: "pkm-bs-004", name: "Charizard", number: "4/102", rarity: "Holo Rare", priceVnd: 0, stock: {}, art: ["#FF8F3D", "#B0300C"], finish: "holo", createdAt: "2026-11-01" },
]);

const GRADED: Card[] = [
  gradedOf(pick(ORIGINAL, "pkm-evs-215"), { id: "pkm-evs-215-psa10", company: "PSA", score: "10", certNumber: "90157724", priceVnd: 92_000_000, trend: 0.15, createdAt: "2026-12-09" }),
  gradedOf(baseCharizard, { id: "pkm-bs-004-psa8", company: "PSA", score: "8", certNumber: "61048832", priceVnd: 33_000_000, trend: 0.06, createdAt: "2026-11-26" }),
  gradedOf(pick(SINGLES, "pkm-pre-161"), { id: "pkm-pre-161-bgs95", company: "BGS", score: "9.5", certNumber: "0013958821", priceVnd: 31_000_000, trend: 0.3, createdAt: "2026-12-05" }),
  gradedOf(pick(SINGLES, "pkm-mew-199"), { id: "pkm-mew-199-cgc10", company: "CGC", score: "10", certNumber: "4217733019", priceVnd: 8_600_000, trend: 0.1, createdAt: "2026-11-19" }),
  gradedOf(pick(ORIGINAL, "pkm-sv08-238"), { id: "pkm-sv08-238-psa10", company: "PSA", score: "10", certNumber: "97331206", priceVnd: 6_900_000, trend: 0.2, createdAt: "2026-12-08" }),
  gradedOf(pick(SINGLES, "pkm-evs-218"), { id: "pkm-evs-218-psa9", company: "PSA", score: "9", certNumber: "77210945", priceVnd: 27_500_000, stock: 0, trend: 0.05, createdAt: "2026-10-27" }),
];

// ---- Hàng nguyên seal và pre-order

const SEALED: Card[] = [
  ...sealed(SV08, [
    { id: "pkm-sv08-booster-pack", name: "Surging Sparks Booster Pack", kind: "Booster Pack", priceVnd: 125_000, stock: 48, art: ["#F2C200", "#1D3F8F"], trend: 0.04, createdAt: "2026-11-15" },
  ]),
  ...sealed(MEW, [
    { id: "pkm-mew-booster-bundle", name: "151 Booster Bundle", kind: "Booster Bundle", priceVnd: 1_350_000, stock: 5, art: ["#E83A3A", "#1E2F7A"], trend: 0.1, createdAt: "2026-11-09" },
    { id: "pkm-mew-etb", name: "151 Elite Trainer Box", kind: "Elite Trainer Box", priceVnd: 1_950_000, stock: 2, art: ["#E83A3A", "#F5F5F5"], trend: 0.16, createdAt: "2026-11-09" },
  ]),
  ...sealed(PRE, [
    { id: "pkm-pre-booster-bundle", name: "Prismatic Evolutions Booster Bundle", kind: "Booster Bundle", priceVnd: 1_650_000, stock: 0, art: ["#F5A3D8", "#2A2F8F"], trend: 0.25, createdAt: "2026-10-30" },
  ]),
  ...sealed(SV2A, [
    { id: "pkm-sv2a-booster-box-jp", name: "Pokémon Card 151 Booster Box (JP)", kind: "Booster Box", priceVnd: 3_800_000, stock: 2, art: ["#E8473A", "#F3E3B8"], trend: 0.18, createdAt: "2026-11-22" },
  ]),
  ...sealed(STT, [
    { id: "pkm-stt-etb", name: "Stellar Tides Elite Trainer Box", kind: "Elite Trainer Box", priceVnd: 1_550_000, stock: 20, art: ["#7FD1FF", "#20306B"], preorderReleaseDate: "2026-12-19", createdAt: "2026-12-09" },
  ]),
];

export const POKEMON_CARDS: Card[] = [...ORIGINAL, ...SINGLES, ...GRADED, ...SEALED];
