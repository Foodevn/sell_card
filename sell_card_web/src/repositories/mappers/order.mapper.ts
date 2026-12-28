import "server-only";

import type { TableRow } from "@/lib/supabase/database.types";
import type { Order, OrderEvent, OrderItem } from "@/models/order.model";

// Đổi dòng Supabase (orders + order_items + order_events, listings + products) sang model của app.
// Enum DB viết thường trùng hằng số app (constants/orders.ts, constants/checkout.ts) nên gán thẳng, không cần đổi.
// Tiền là BIGINT: PostgREST trả về số JSON; vẫn bọc Number() cho chắc.

/** Cột đọc cho một đơn, kèm dòng hàng và lịch sử. Mọi truy vấn đơn trong order.repository.ts dùng chung. */
export const ORDER_SELECT = `
  order_code, user_id, status,
  ship_name, ship_phone, ship_email, ship_province, ship_address, customer_note,
  shipping_method, tracking_number,
  subtotal, shipping_fee, insurance_fee, total,
  payment_method, payment_status, created_at,
  order_items ( id, listing_id, product_id, product_name, spec, condition, grade_label, unit_price, quantity,
    products ( card_sets ( release_date ) ) ),
  order_events ( id, status, note, created_at )
`;

type OrderItemRow = Pick<
  TableRow<"order_items">,
  "id" | "listing_id" | "product_id" | "product_name" | "spec" | "condition" | "grade_label" | "unit_price" | "quantity"
> & { products: { card_sets: Pick<TableRow<"card_sets">, "release_date"> | null } | null };

type OrderEventRow = Pick<TableRow<"order_events">, "id" | "status" | "note" | "created_at">;

export type OrderRow = Pick<
  TableRow<"orders">,
  | "order_code"
  | "user_id"
  | "status"
  | "ship_name"
  | "ship_phone"
  | "ship_email"
  | "ship_province"
  | "ship_address"
  | "customer_note"
  | "shipping_method"
  | "tracking_number"
  | "subtotal"
  | "shipping_fee"
  | "insurance_fee"
  | "total"
  | "payment_method"
  | "payment_status"
  | "created_at"
> & {
  order_items: OrderItemRow[];
  order_events: OrderEventRow[];
};

function toOrderItem(row: OrderItemRow): OrderItem {
  return {
    listingId: row.listing_id,
    cardId: row.product_id,
    name: row.product_name,
    spec: row.spec,
    condition: row.condition,
    gradeLabel: row.grade_label,
    priceVnd: Number(row.unit_price),
    quantity: row.quantity,
    releaseDate: row.products?.card_sets?.release_date ?? null,
  };
}

function toOrderEvent(row: OrderEventRow): OrderEvent {
  return { status: row.status, at: new Date(row.created_at), note: row.note };
}

export function toOrder(row: OrderRow): Order {
  // Dòng hàng theo thứ tự lúc đặt; lịch sử cũ trước mới sau (cùng thời điểm thì theo id).
  const items = [...row.order_items].sort((a, b) => a.id - b.id).map(toOrderItem);
  const events = [...row.order_events]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || a.id - b.id)
    .map(toOrderEvent);

  return {
    code: row.order_code,
    userId: row.user_id,
    recipient: {
      fullName: row.ship_name,
      phone: row.ship_phone,
      email: row.ship_email,
      province: row.ship_province,
      address: row.ship_address,
    },
    customerNote: row.customer_note,
    items,
    subtotalVnd: Number(row.subtotal),
    shippingMethod: row.shipping_method,
    shippingFeeVnd: Number(row.shipping_fee),
    insuranceVnd: Number(row.insurance_fee),
    totalVnd: Number(row.total),
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    trackingNumber: row.tracking_number,
    events,
    createdAt: new Date(row.created_at),
  };
}

// ---- Listing lúc đặt đơn (giá, tồn kho hiện tại)

/** Cột đọc cho listing khi đặt đơn: giá, tồn kho, còn bán không, tên sản phẩm (để báo lỗi dễ hiểu). */
export const ORDER_LISTING_SELECT = "id, price, stock, reserved, is_active, product:products ( name, is_active )";

export type OrderListingRow = Pick<TableRow<"listings">, "id" | "price" | "stock" | "reserved" | "is_active"> & {
  product: Pick<TableRow<"products">, "name" | "is_active"> | null;
};

/** Listing như service đặt đơn cần: giá hiện tại và số còn bán được. */
export interface OrderListing {
  listingId: string;
  productName: string | null;
  priceVnd: number;
  /** Bán được = stock - reserved (phần reserved đang giữ cho đơn chờ xác nhận). */
  availableQuantity: number;
  /** Listing và sản phẩm đều đang bán (is_active). */
  onSale: boolean;
}

export function toOrderListing(row: OrderListingRow): OrderListing {
  return {
    listingId: row.id,
    productName: row.product?.name ?? null,
    priceVnd: Number(row.price),
    availableQuantity: Math.max(0, row.stock - row.reserved),
    onSale: row.is_active && (row.product?.is_active ?? false),
  };
}
