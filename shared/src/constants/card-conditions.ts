// Tình trạng thẻ. Mỗi tình trạng có giá và tồn kho riêng.
export const CARD_CONDITIONS = ["NM", "LP", "MP", "HP", "DMG"] as const;

export type CardCondition = (typeof CARD_CONDITIONS)[number];

export const CARD_CONDITION_LABELS: Record<CardCondition, string> = {
  NM: "Near Mint",
  LP: "Lightly Played",
  MP: "Moderately Played",
  HP: "Heavily Played",
  DMG: "Damaged",
};

/** Mức tình trạng từ 5 (NM) xuống 1 (DMG): dùng cho thanh 5 ô, không phụ thuộc màu. */
export const CARD_CONDITION_LEVELS: Record<CardCondition, number> = {
  NM: 5,
  LP: 4,
  MP: 3,
  HP: 2,
  DMG: 1,
};

export function isCardCondition(value: string): value is CardCondition {
  return (CARD_CONDITIONS as readonly string[]).includes(value);
}
