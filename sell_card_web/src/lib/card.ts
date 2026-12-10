import type { CardSummaryDto } from "@/models/dto/card.dto";

/** Dòng thông số kiểu nhãn hãng chấm điểm: "SV08 · 238/191 · EN". Phụ kiện chỉ ghi loại. */
export function cardSpecLine(
  card: Pick<CardSummaryDto, "setCode" | "number" | "language" | "setName" | "productType">,
): string {
  if (card.productType === "accessory") return card.setName;
  // One Piece, Yu-Gi-Oh! đã có mã set trong số thứ tự (OP01-024, LOB-005): không lặp lại.
  const setCode = card.number.startsWith(card.setCode) ? "" : card.setCode;
  return [setCode, card.number, card.language].filter(Boolean).join(" · ");
}
