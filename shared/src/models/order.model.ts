import type { CardCondition } from "@shared/constants/card-conditions";
import type { PaymentMethodId, ShippingMethodId } from "@shared/constants/checkout";
import type { OrderStatus, PaymentStatus } from "@shared/constants/orders";

// Model đơn hàng như lưu trong database (docs/spec.md: `orders`, `order_items`, `payments`).
// Dòng sản phẩm lưu lại tên, thông số, giá lúc đặt: sản phẩm có đổi giá hay bị gỡ thì đơn cũ vẫn đúng.

export interface OrderItem {
  listingId: string;
  cardId: string;
  name: string;
  /** Dòng thông số lúc đặt, vd. "SV08 · 238/191 · EN". */
  spec: string;
  condition: CardCondition | null;
  /** "PSA 10" với thẻ đã chấm điểm. */
  gradeLabel: string | null;
  priceVnd: number;
  quantity: number;
  /** Ngày phát hành hiện tại của set (YYYY-MM-DD), không phải lúc đặt: shop dời ngày thì đơn cũ cũng theo. */
  releaseDate: string | null;
}

export interface OrderRecipient {
  fullName: string;
  /** Đã chuẩn hoá: 0901234567. */
  phone: string;
  email: string | null;
  province: string;
  /** Số nhà, đường, phường / xã, quận / huyện. */
  address: string;
}

/** Một mốc trong lịch sử đơn: đổi trạng thái, kèm ghi chú (lý do hủy, mã vận đơn...). */
export interface OrderEvent {
  status: OrderStatus;
  at: Date;
  note: string | null;
}

export interface Order {
  /** Mã đơn, cũng là khoá chính: CV261209-042. */
  code: string;
  /** null với khách đặt không đăng nhập. */
  userId: string | null;
  recipient: OrderRecipient;
  /** Ghi chú của khách khi đặt. */
  customerNote: string | null;
  items: OrderItem[];
  subtotalVnd: number;
  shippingMethod: ShippingMethodId;
  shippingFeeVnd: number;
  insuranceVnd: number;
  totalVnd: number;
  paymentMethod: PaymentMethodId;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  trackingNumber: string | null;
  /** Lịch sử đơn, cũ trước mới sau; mốc đầu là lúc đặt. */
  events: OrderEvent[];
  createdAt: Date;
}
