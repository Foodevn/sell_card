import "server-only";

import type { PaymentMethodId, ShippingMethodId } from "@/constants/checkout";
import type { OrderStatus } from "@/constants/orders";
import { normalize } from "@/lib/text";
import type { Order } from "@/models/order.model";

import { SAMPLE_ORDERS } from "./sample-data/orders";

// Repository đơn hàng: tầng DUY NHẤT đọc dữ liệu đơn. Hiện đọc đơn mẫu trong bộ nhớ;
// khi có Supabase thì đọc bảng `orders` + `order_items` (quản trị dùng khoá service_role ở server,
// khách chỉ đọc đơn của mình qua RLS). Service / UI không phải đổi.

export interface FindOrdersFilter {
  q?: string;
  status?: OrderStatus;
  payment?: PaymentMethodId;
  shipping?: ShippingMethodId;
}

/** Tìm theo mã đơn, tên người nhận (bỏ dấu), số điện thoại hoặc mã vận đơn. */
function matchesKeyword(order: Order, keyword: string): boolean {
  const compact = keyword.replace(/[\s.-]/g, "").toUpperCase();
  if (order.code.replace("-", "").includes(compact) || order.trackingNumber?.includes(compact)) return true;
  if (/^\+?\d{3,}$/.test(compact) && order.recipient.phone.includes(compact.replace(/^\+84/, "0"))) return true;
  const name = normalize(order.recipient.fullName);
  return normalize(keyword)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => name.includes(token));
}

export const orderRepository = {
  async findMany(filter: FindOrdersFilter): Promise<Order[]> {
    return SAMPLE_ORDERS.filter(
      (order) =>
        (!filter.status || order.status === filter.status) &&
        (!filter.payment || order.paymentMethod === filter.payment) &&
        (!filter.shipping || order.shippingMethod === filter.shipping) &&
        (!filter.q || matchesKeyword(order, filter.q)),
    );
  },

  async findAll(): Promise<Order[]> {
    return SAMPLE_ORDERS;
  },

  async findByCode(code: string): Promise<Order | null> {
    return SAMPLE_ORDERS.find((order) => order.code === code) ?? null;
  },

  async findByUser(userId: string): Promise<Order[]> {
    return SAMPLE_ORDERS.filter((order) => order.userId === userId);
  },
};
