// Phương thức giao hàng và thanh toán (docs/spec.md, "Thanh toán", "Vận chuyển").
// Phí giao hàng dưới đây là phí ước tính mẫu; khi nối API GHN / GHTK / Viettel Post thì lấy phí thật.

export const SHIPPING_METHODS = [
  { id: "ghn", label: "GHN", eta: "1–2 ngày", feeVnd: 35_000 },
  { id: "ghtk", label: "GHTK", eta: "2–3 ngày", feeVnd: 30_000 },
  { id: "viettel-post", label: "Viettel Post", eta: "2–4 ngày", feeVnd: 28_000 },
] as const;

export type ShippingMethodId = (typeof SHIPPING_METHODS)[number]["id"];

/** Mọi cách thanh toán database chấp nhận: dùng để hiện và lọc đơn (kể cả đơn cũ). */
export const PAYMENT_METHODS = [
  { id: "cod", label: "Thanh toán khi nhận hàng (COD)" },
  { id: "vietqr", label: "Chuyển khoản VietQR" },
  { id: "vnpay", label: "VNPay" },
  { id: "momo", label: "Ví MoMo" },
  { id: "zalopay", label: "ZaloPay" },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

/**
 * Các cách khách chọn được khi đặt hàng. Chỉ thêm vào đây khi khách trả tiền được thật
 * (VietQR: có mã QR / số tài khoản; ví và VNPay: đã nối cổng thanh toán).
 */
const CHECKOUT_PAYMENT_METHOD_IDS: readonly PaymentMethodId[] = ["cod"];

export const CHECKOUT_PAYMENT_METHODS = PAYMENT_METHODS.filter((method) => CHECKOUT_PAYMENT_METHOD_IDS.includes(method.id));

/** Phí bảo hiểm vận chuyển: % giá trị hàng. */
export const SHIPPING_INSURANCE_RATE = 0.005;

export function isShippingMethodId(value: string): value is ShippingMethodId {
  return SHIPPING_METHODS.some((method) => method.id === value);
}

export function isPaymentMethodId(value: string): value is PaymentMethodId {
  return PAYMENT_METHODS.some((method) => method.id === value);
}

/** Cách thanh toán đang nhận cho đơn mới. */
export function isCheckoutPaymentMethodId(value: string): value is PaymentMethodId {
  return CHECKOUT_PAYMENT_METHODS.some((method) => method.id === value);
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
