// Đơn hàng: trạng thái xử lý, trạng thái thanh toán, sắp xếp và tham số URL của trang quản trị /admin/orders.

/**
 * Luồng xử lý: pending (khách vừa đặt) -> packing (shop đã xác nhận, đang soạn hàng)
 * -> shipping (đã giao cho đơn vị vận chuyển) -> delivered. Nhánh phụ: cancelled, returned.
 */
export const ORDER_STATUSES = ["pending", "packing", "shipping", "delivered", "cancelled", "returned"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  packing: "Đang đóng gói",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
  returned: "Hoàn trả",
};

/** Các bước hiện trên thanh tiến trình (đơn bình thường, không hủy / hoàn). */
export const ORDER_PROGRESS = ["pending", "packing", "shipping", "delivered"] as const satisfies readonly OrderStatus[];
export type OrderProgressStep = (typeof ORDER_PROGRESS)[number];

export const ORDER_PROGRESS_LABELS: Record<OrderProgressStep, string> = {
  pending: "Đã đặt hàng",
  packing: "Đang đóng gói",
  shipping: "Đang giao",
  delivered: "Đã giao",
};

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  refunded: "Đã hoàn tiền",
};

export const ORDER_SORT_OPTIONS = ["newest", "oldest", "total-desc"] as const;
export type OrderSortOption = (typeof ORDER_SORT_OPTIONS)[number];

export const ORDER_SORT_LABELS: Record<OrderSortOption, string> = {
  newest: "Mới nhất",
  oldest: "Cũ nhất",
  "total-desc": "Giá trị cao nhất",
};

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
