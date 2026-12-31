// Phương thức giao hàng và thanh toán (docs/spec.md, "Thanh toán", "Vận chuyển").
// Tên đầy đủ của cách thanh toán, thời gian giao hàng theo từng ngôn ngữ nằm trong shared/src/i18n.
// Phí giao hàng dưới đây là phí ước tính mẫu; khi nối API GHN / GHTK / Viettel Post thì lấy phí thật.

export const SHIPPING_METHODS = [
  { id: "ghn", feeVnd: 35_000 },
  { id: "ghtk", feeVnd: 30_000 },
  { id: "viettel-post", feeVnd: 28_000 },
] as const;

export type ShippingMethodId = (typeof SHIPPING_METHODS)[number]["id"];

/** Mọi cách thanh toán database chấp nhận: dùng để hiện và lọc đơn (kể cả đơn cũ). */
export const PAYMENT_METHOD_IDS = ["cod", "vietqr", "vnpay", "momo", "zalopay"] as const;

export type PaymentMethodId = (typeof PAYMENT_METHOD_IDS)[number];

/**
 * Các cách khách chọn được khi đặt hàng. Chỉ thêm vào đây khi khách trả tiền được thật
 * (VietQR: có mã QR / số tài khoản; ví và VNPay: đã nối cổng thanh toán).
 */
export const CHECKOUT_PAYMENT_METHOD_IDS: readonly PaymentMethodId[] = ["cod"];

/** Phí bảo hiểm vận chuyển: % giá trị hàng. */
export const SHIPPING_INSURANCE_RATE = 0.005;

export function isShippingMethodId(value: string): value is ShippingMethodId {
  return SHIPPING_METHODS.some((method) => method.id === value);
}

export function isPaymentMethodId(value: string): value is PaymentMethodId {
  return (PAYMENT_METHOD_IDS as readonly string[]).includes(value);
}

/** Cách thanh toán đang nhận cho đơn mới. */
export function isCheckoutPaymentMethodId(value: string): value is PaymentMethodId {
  return (CHECKOUT_PAYMENT_METHOD_IDS as readonly string[]).includes(value);
}

/** Tên ngắn của cách thanh toán (bảng quản trị, phiếu đóng gói). */
export const PAYMENT_METHOD_SHORT_LABELS: Record<PaymentMethodId, string> = {
  cod: "COD",
  vietqr: "VietQR",
  vnpay: "VNPay",
  momo: "MoMo",
  zalopay: "ZaloPay",
};

export const SHIPPING_METHOD_LABELS: Record<ShippingMethodId, string> = {
  ghn: "GHN",
  ghtk: "GHTK",
  "viettel-post": "Viettel Post",
};
