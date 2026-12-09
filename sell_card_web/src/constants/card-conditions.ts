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
