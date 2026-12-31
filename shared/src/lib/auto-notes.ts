import type { AdminMessages, Messages } from "@shared/i18n/types";

// Ghi chú do hệ thống tự soạn được lưu trong database bằng tiếng Việt: lịch sử đơn (server/src/services/order.service.ts)
// và lịch sử kho (server/src/repositories). Ở đây nhận ra các câu đó để hiện theo ngôn ngữ đang xem.
// Câu nhân viên tự gõ (lý do hủy, lý do kiểm kho...) giữ nguyên.

export const CONFIRMED_NOTE = "Shop đã xác nhận đơn.";

export function handedOverNote(carrier: string, trackingNumber: string): string {
  return `Đã giao cho ${carrier}, mã vận đơn ${trackingNumber}.`;
}

const HANDED_OVER = /^Đã giao cho (.+), mã vận đơn (.+)\.$/;

/** Ghi chú của một mốc trong lịch sử đơn. */
export function orderNote(note: string, t: Messages): string {
  if (note === CONFIRMED_NOTE) return t.order.confirmedNote;
  const handedOver = HANDED_OVER.exec(note);
  return handedOver ? t.order.handedOverNote(handedOver[1], handedOver[2]) : note;
}

export const OPENING_STOCK_NOTE = "Nhập hàng đầu kỳ";

/** Ghi chú kho khi đơn được xác nhận / hủy / hoàn. */
export const orderStockNote = (action: "Đơn" | "Hủy đơn" | "Hoàn đơn", code: string) => `${action} ${code}`;

const ORDER_STOCK_NOTE = /^(Đơn|Hủy đơn|Hoàn đơn) (CV\d{6}-\d{3})$/;

/** Ghi chú của một lần đổi kho. */
export function inventoryNote(note: string, t: AdminMessages): string {
  const text = t.admin.product;
  if (note === OPENING_STOCK_NOTE) return text.openingNote;
  const [, action, code] = ORDER_STOCK_NOTE.exec(note) ?? [];
  if (action === "Đơn") return text.saleNote(code);
  if (action === "Hủy đơn") return text.cancelNote(code);
  return action === "Hoàn đơn" ? text.returnNote(code) : note;
}
