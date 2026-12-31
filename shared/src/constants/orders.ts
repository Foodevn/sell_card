// Đơn hàng: trạng thái xử lý, trạng thái thanh toán, sắp xếp và tham số URL của trang quản trị /admin/orders.
// Nhãn hiện cho người dùng nằm trong shared/src/i18n.

/**
 * Luồng xử lý: pending (khách vừa đặt) -> packing (shop đã xác nhận, đang soạn hàng)
 * -> shipping (đã giao cho đơn vị vận chuyển) -> delivered. Nhánh phụ: cancelled, returned.
 */
export const ORDER_STATUSES = ["pending", "packing", "shipping", "delivered", "cancelled", "returned"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Các bước hiện trên thanh tiến trình (đơn bình thường, không hủy / hoàn). */
export const ORDER_PROGRESS = ["pending", "packing", "shipping", "delivered"] as const satisfies readonly OrderStatus[];
export type OrderProgressStep = (typeof ORDER_PROGRESS)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ORDER_SORT_OPTIONS = ["newest", "oldest", "total-desc"] as const;
export type OrderSortOption = (typeof ORDER_SORT_OPTIONS)[number];

/** Tên tham số trên URL: /admin/orders?status=packing&payment=cod&shipping=ghn&q=...&sort=...&page=2 */
export const ORDER_PARAMS = {
  q: "q",
  status: "status",
  payment: "payment",
  shipping: "shipping",
  sort: "sort",
  page: "page",
} as const;

/** Mã đơn dạng CV + ngày đặt (yymmdd) + số thứ tự: CV261209-042. */
export const ORDER_CODE_PATTERN = /^CV\d{6}-\d{3}$/;

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isOrderSortOption(value: string): value is OrderSortOption {
  return (ORDER_SORT_OPTIONS as readonly string[]).includes(value);
}
