// Loại sản phẩm, ngôn ngữ, kiểu in và hãng chấm điểm.

export const PRODUCT_TYPES = ["single", "sealed", "graded", "accessory"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  single: "Thẻ lẻ",
  sealed: "Hàng nguyên seal",
  graded: "Thẻ đã chấm điểm",
  accessory: "Phụ kiện",
};

export const CARD_LANGUAGES = ["EN", "JP", "VN", "CN"] as const;
export type CardLanguage = (typeof CARD_LANGUAGES)[number];

export const CARD_LANGUAGE_LABELS: Record<CardLanguage, string> = {
  EN: "Tiếng Anh",
  JP: "Tiếng Nhật",
  VN: "Tiếng Việt",
  CN: "Tiếng Trung",
};

export const CARD_FINISHES = ["normal", "holo", "reverse-holo"] as const;
export type CardFinish = (typeof CARD_FINISHES)[number];

export const CARD_FINISH_LABELS: Record<CardFinish, string> = {
  normal: "Thường",
  holo: "Holo",
  "reverse-holo": "Reverse holo",
};

export const GRADING_COMPANIES = ["PSA", "BGS", "CGC"] as const;
export type GradingCompany = (typeof GRADING_COMPANIES)[number];

/** Độ hiếm được coi là "cao": nhãn độ hiếm tô đậm. */
export const HIGH_RARITIES = [
  "Special Illustration Rare",
  "Hyper Rare",
  "Secret Rare",
  "Quarter Century Secret Rare",
  "Platinum Secret Rare",
  "Ultra Rare",
  "Alternate Art",
  "Mythic Rare",
  "Super Rare",
] as const;

export function isCardFinish(value: string): value is CardFinish {
  return (CARD_FINISHES as readonly string[]).includes(value);
}

export function isGradingCompany(value: string): value is GradingCompany {
  return (GRADING_COMPANIES as readonly string[]).includes(value);
}

export function isProductType(value: string): value is ProductType {
  return (PRODUCT_TYPES as readonly string[]).includes(value);
}

export function isCardLanguage(value: string): value is CardLanguage {
  return (CARD_LANGUAGES as readonly string[]).includes(value);
}

export function isHighRarity(rarity: string): boolean {
  return (HIGH_RARITIES as readonly string[]).includes(rarity);
}
