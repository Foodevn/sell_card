import type { Card } from "@/models/card.model";

import { accessory, card, listing } from "./builders";

// Phụ kiện dùng chung mọi game (game = null). Mã nhóm (code) quyết định hình vẽ tạm:
// SLV sleeve, TPL toploader, MGH hộp nam châm, SVR card saver, BND binder, PMT playmat, DBX deck box, BOX hộp đựng.

const ORIGINAL: Card[] = [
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

const MORE: Card[] = [
  accessory({ id: "acc-sleeve-gloss-100", name: "Sleeve bóng 66×91 mm (100 cái)", code: "SLV", kind: "Sleeve", priceVnd: 110_000, stock: 35, art: ["#1F4E9A", "#0B1E40"], createdAt: "2026-11-05" }),
  accessory({ id: "acc-sleeve-small-60", name: "Sleeve cỡ nhỏ 62×89 mm cho Yu-Gi-Oh! (60 cái)", code: "SLV", kind: "Sleeve", priceVnd: 95_000, stock: 22, art: ["#6B46C1", "#24124F"], createdAt: "2026-11-05" }),
  accessory({ id: "acc-sleeve-inner-100", name: "Sleeve lót trong 64×89 mm (100 cái)", code: "SLV", kind: "Sleeve", priceVnd: 60_000, stock: 50, art: ["#F4F4F4", "#BDBDBD"], createdAt: "2026-10-20" }),
  accessory({ id: "acc-penny-sleeve-100", name: "Penny sleeve (100 cái)", code: "SLV", kind: "Sleeve", priceVnd: 25_000, stock: 120, art: ["#E6E6E6", "#A8A8A8"], createdAt: "2026-10-20" }),
  accessory({ id: "acc-toploader-55pt", name: "Toploader dày 55pt (25 cái)", code: "TPL", kind: "Toploader", priceVnd: 65_000, stock: 30, art: ["#CFCFCF", "#8A8A8A"], createdAt: "2026-11-05" }),
  accessory({ id: "acc-magnetic-35pt", name: "Hộp nam châm one-touch 35pt", code: "MGH", kind: "Hộp nam châm", priceVnd: 45_000, stock: 0, art: ["#BFE3F5", "#5A8FAF"], createdAt: "2026-11-18" }),
  accessory({ id: "acc-card-saver-50", name: "Card Saver I, gửi chấm điểm (50 cái)", code: "SVR", kind: "Card saver", priceVnd: 95_000, stock: 18, art: ["#E0E0E0", "#9A9A9A"], createdAt: "2026-11-18" }),
  accessory({ id: "acc-binder-4-pocket", name: "Binder 4 ô, chứa 160 thẻ", code: "BND", kind: "Binder", priceVnd: 220_000, stock: 9, art: ["#2F6B3F", "#0F2A17"], createdAt: "2026-10-28" }),
  accessory({ id: "acc-playmat-60x35", name: "Playmat cao su 60×35 cm", code: "PMT", kind: "Playmat", priceVnd: 350_000, stock: 7, art: ["#2E4A3A", "#0F1F17"], createdAt: "2026-11-30" }),
  accessory({ id: "acc-deck-box-100", name: "Deck box chứa 100 thẻ có sleeve", code: "DBX", kind: "Deck box", priceVnd: 180_000, stock: 14, art: ["#C8312B", "#4A0F0C"], createdAt: "2026-11-30" }),
  accessory({ id: "acc-storage-box-800", name: "Hộp giấy đựng 800 thẻ", code: "BOX", kind: "Hộp đựng", priceVnd: 70_000, stock: 25, art: ["#F2F2F2", "#C4C4C4"], createdAt: "2026-10-20" }),
];

export const ACCESSORY_CARDS: Card[] = [...ORIGINAL, ...MORE];
