import type { Messages } from "@shared/i18n/types";
import type { CardSummaryDto } from "@shared/models/dto/card.dto";
import type { OrderItemDto } from "@shared/models/dto/order.dto";

/** Tên loại sản phẩm theo ngôn ngữ đang xem. Loại shop tự thêm (mã chưa có bản dịch) thì hiện tên trong database. */
export function typeName(code: string, name: string, t: Messages): string {
  return t.productTypeNames[code] ?? name;
}

/** Dòng thông số kiểu nhãn hãng chấm điểm: "SV08 · 238/191 · EN". Phụ kiện chỉ ghi loại. */
export function cardSpecLine(
  card: Pick<CardSummaryDto, "setCode" | "number" | "language" | "setName" | "productType">,
  t: Messages,
): string {
  // Phụ kiện: setCode, setName là mã và tên nhóm phụ kiện (xem server/src/repositories/mappers/card.mapper.ts).
  if (card.productType === "accessory") return typeName(card.setCode, card.setName, t);
  // One Piece, Yu-Gi-Oh! đã có mã set trong số thứ tự (OP01-024, LOB-005): không lặp lại.
  const setCode = card.number.startsWith(card.setCode) ? "" : card.setCode;
  return [setCode, card.number, card.language].filter(Boolean).join(" · ");
}

/**
 * Dòng thông số của một món trong đơn: ghi đúng lúc đặt (item.spec), sau này sản phẩm có sửa thì đơn vẫn giữ nguyên.
 * Riêng phụ kiện, chữ lưu trong đơn là tên loại bằng tiếng Việt nên lấy theo ngôn ngữ đang xem.
 */
export function orderItemSpec(item: Pick<OrderItemDto, "spec" | "art">, t: Messages): string {
  return item.art?.productType === "accessory" ? cardSpecLine(item.art, t) : item.spec;
}

/** Tên set hiện cho khách. Phụ kiện không thuộc set nào: ghi loại phụ kiện. */
export function shownSetName(card: Pick<CardSummaryDto, "productType" | "setCode" | "setName">, t: Messages): string {
  return card.productType === "accessory" ? typeName(card.setCode, card.setName, t) : card.setName;
}
