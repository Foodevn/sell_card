// Thông tin chung của shop. Tên shop chưa chốt (xem docs/spec.md, "Bước tiếp theo"): đổi ở đây.
export const SITE = {
  name: "Card Vault",
  /** Tên hiển thị bằng font pixel: chỉ chữ Latin không dấu. */
  wordmark: "CARD VAULT",
  description: "Shop thẻ bài sưu tầm: Pokémon, One Piece, Yu-Gi-Oh!, Magic. Thẻ lẻ, hàng nguyên seal, thẻ đã chấm điểm.",
  hotline: "0900 000 000",
  /** Thẻ có giá từ mức này được gợi ý mua bảo hiểm vận chuyển. */
  insuranceThresholdVnd: 2_000_000,
} as const;
