import type { CardCondition } from "@shared/constants/card-conditions";
import type { PaymentMethodId, ShippingMethodId } from "@shared/constants/checkout";
import type { OrderStatus, PaymentStatus } from "@shared/constants/orders";
import type { Order, OrderEvent, OrderItem } from "@shared/models/order.model";

// Đổi dòng database (orders + order_items + order_events, listings + products) sang model của app.
// ENUM trong database trùng hằng số của app nên gán thẳng, không cần đổi.

export interface OrderRow {
  id: number;
  order_code: string;
  user_id: string | null;
  status: OrderStatus;
  ship_name: string;
  ship_phone: string;
  ship_email: string | null;
  ship_province: string;
  ship_address: string;
  customer_note: string | null;
  shipping_method: ShippingMethodId;
  tracking_number: string | null;
  subtotal: number;
  shipping_fee: number;
  insurance_fee: number;
  total: number;
  payment_method: PaymentMethodId;
  payment_status: PaymentStatus;
  created_at: Date;
}

export interface OrderItemRow {
  order_id: number;
  listing_id: string;
  product_id: string;
  product_name: string;
  spec: string;
  card_condition: CardCondition | null;
  grade_label: string | null;
  unit_price: number;
  quantity: number;
  release_date: string | null;
}

export interface OrderEventRow {
  order_id: number;
  status: OrderStatus;
  note: string | null;
  created_at: Date;
}

function toOrderItem(row: OrderItemRow): OrderItem {
  return {
    listingId: row.listing_id,
    cardId: row.product_id,
    name: row.product_name,
    spec: row.spec,
    condition: row.card_condition,
    gradeLabel: row.grade_label,
    priceVnd: row.unit_price,
    quantity: row.quantity,
    releaseDate: row.release_date,
  };
}

function toOrderEvent(row: OrderEventRow): OrderEvent {
  return { status: row.status, at: row.created_at, note: row.note };
}

/** @param items, events Đã xếp sẵn: dòng hàng theo thứ tự lúc đặt, lịch sử cũ trước mới sau. */
export function toOrder(row: OrderRow, items: OrderItemRow[], events: OrderEventRow[]): Order {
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
    items: items.map(toOrderItem),
    subtotalVnd: row.subtotal,
    shippingMethod: row.shipping_method,
    shippingFeeVnd: row.shipping_fee,
    insuranceVnd: row.insurance_fee,
    totalVnd: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    trackingNumber: row.tracking_number,
    events: events.map(toOrderEvent),
    createdAt: row.created_at,
  };
}

// ---- Listing lúc đặt đơn (giá, tồn kho hiện tại)

export interface OrderListingRow {
  id: string;
  price: number;
  stock: number;
  reserved: number;
  is_active: boolean;
  product_is_active: boolean;
  product_name: string;
}

/** Listing như service đặt đơn cần: giá hiện tại và số còn bán được. */
export interface OrderListing {
  listingId: string;
  productName: string;
  priceVnd: number;
  /** Bán được = stock - reserved (phần reserved đang giữ cho đơn chờ xác nhận). */
  availableQuantity: number;
  /** Listing và sản phẩm đều đang bán (is_active). */
  onSale: boolean;
}

export function toOrderListing(row: OrderListingRow): OrderListing {
  return {
    listingId: row.id,
    productName: row.product_name,
    priceVnd: row.price,
    availableQuantity: Math.max(0, row.stock - row.reserved),
    onSale: row.is_active && row.product_is_active,
  };
}
