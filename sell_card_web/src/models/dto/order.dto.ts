import {
  isPaymentMethodId,
  isShippingMethodId,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/constants/checkout";
import {
  ORDER_CODE_PATTERN,
  ORDER_PARAMS,
  isOrderSortOption,
  isOrderStatus,
  type OrderSortOption,
  type OrderStatus,
  type PaymentStatus,
} from "@/constants/orders";
import { isValidPhone, normalizePhone, PHONE_ERROR } from "@/lib/validation";
import type { Order, OrderItem, OrderRecipient } from "@/models/order.model";

import type { CardSummaryDto, ParseResult } from "./card.dto";

// DTO đơn hàng. Thời điểm gửi ra dạng chuỗi ISO để dùng được ở cả client.
// Có hai bản chi tiết: bản đầy đủ cho quản trị, bản che bớt thông tin cá nhân cho khách tra cứu.

/** Đủ dữ liệu để vẽ ảnh thẻ (CardArt); null nếu sản phẩm đã bị gỡ khỏi danh mục. */
export type OrderItemArtDto = Pick<
  CardSummaryDto,
  "id" | "name" | "productType" | "setCode" | "setName" | "number" | "rarity" | "language" | "art" | "finish" | "grade" | "imageUrl"
>;

export interface OrderItemDto extends OrderItem {
  lineTotalVnd: number;
  art: OrderItemArtDto | null;
}

export interface OrderEventDto {
  status: OrderStatus;
  /** ISO datetime */
  at: string;
  note: string | null;
}

export interface OrderSummaryDto {
  code: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  /** Tổng số lượng sản phẩm. */
  itemCount: number;
  firstItemName: string;
  totalVnd: number;
  paymentMethod: PaymentMethodId;
  paymentStatus: PaymentStatus;
  shippingMethod: ShippingMethodId;
  trackingNumber: string | null;
  status: OrderStatus;
  /** ISO datetime */
  createdAt: string;
}

interface OrderBaseDto {
  code: string;
  items: OrderItemDto[];
  subtotalVnd: number;
  shippingMethod: ShippingMethodId;
  shippingFeeVnd: number;
  insuranceVnd: number;
  totalVnd: number;
  paymentMethod: PaymentMethodId;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  trackingNumber: string | null;
  events: OrderEventDto[];
  /** ISO datetime */
  createdAt: string;
}

/** Bản đầy đủ cho trang quản trị. */
export interface OrderDetailDto extends OrderBaseDto {
  userId: string | null;
  recipient: OrderRecipient;
  customerNote: string | null;
}

/**
 * Bản cho khách: không có địa chỉ chi tiết, số điện thoại bị che.
 * `recipient` là null ở trang đặt hàng thành công (mở bằng mã đơn, không kèm số điện thoại).
 */
export interface OrderTrackingDto extends OrderBaseDto {
  recipient: {
    fullName: string;
    /** "0900 *** 187" */
    phoneMasked: string;
    province: string;
  } | null;
}

export function toOrderSummaryDto(order: Order): OrderSummaryDto {
  return {
    code: order.code,
    userId: order.userId,
    customerName: order.recipient.fullName,
    customerPhone: order.recipient.phone,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    firstItemName: order.items[0]?.name ?? "",
    totalVnd: order.totalVnd,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    shippingMethod: order.shippingMethod,
    trackingNumber: order.trackingNumber,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
  };
}

function toBaseDto(order: Order, artOf: (cardId: string) => OrderItemArtDto | null): OrderBaseDto {
  return {
    code: order.code,
    items: order.items.map((item) => ({ ...item, lineTotalVnd: item.priceVnd * item.quantity, art: artOf(item.cardId) })),
    subtotalVnd: order.subtotalVnd,
    shippingMethod: order.shippingMethod,
    shippingFeeVnd: order.shippingFeeVnd,
    insuranceVnd: order.insuranceVnd,
    totalVnd: order.totalVnd,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    trackingNumber: order.trackingNumber,
    events: order.events.map((event) => ({ status: event.status, at: event.at.toISOString(), note: event.note })),
    createdAt: order.createdAt.toISOString(),
  };
}

export function toOrderDetailDto(order: Order, artOf: (cardId: string) => OrderItemArtDto | null): OrderDetailDto {
  return { ...toBaseDto(order, artOf), userId: order.userId, recipient: order.recipient, customerNote: order.customerNote };
}

/** "0900541187" -> "0900 *** 187" */
function maskPhone(phone: string): string {
  return phone.length >= 7 ? `${phone.slice(0, 4)} *** ${phone.slice(-3)}` : "***";
}

export function toOrderTrackingDto(
  order: Order,
  artOf: (cardId: string) => OrderItemArtDto | null,
  { withRecipient }: { withRecipient: boolean },
): OrderTrackingDto {
  return {
    ...toBaseDto(order, artOf),
    recipient: withRecipient
      ? {
          fullName: order.recipient.fullName,
          phoneMasked: maskPhone(order.recipient.phone),
          province: order.recipient.province,
        }
      : null,
  };
}

// ---- Tra cứu đơn (POST /api/orders/lookup)

export interface OrderLookupDto {
  code: string;
  phone: string;
}

/** Chuẩn hoá mã đơn người dùng gõ: bỏ khoảng trắng, viết hoa. */
export function normalizeOrderCode(value: string): string {
  return value.replace(/\s/g, "").toUpperCase();
}

export function parseOrderLookup(input: unknown): ParseResult<OrderLookupDto> {
  const body = (input ?? {}) as Record<string, unknown>;
  const code = normalizeOrderCode(String(body.code ?? ""));
  const phone = String(body.phone ?? "");
  if (!ORDER_CODE_PATTERN.test(code)) return { ok: false, error: "Mã đơn có dạng CV261209-042." };
  if (!isValidPhone(phone)) return { ok: false, error: PHONE_ERROR };
  return { ok: true, data: { code, phone: normalizePhone(phone) } };
}

// ---- Danh sách đơn cho quản trị

export interface ListOrdersQueryDto {
  q?: string;
  status?: OrderStatus;
  payment?: PaymentMethodId;
  shipping?: ShippingMethodId;
  sort: OrderSortOption;
  page: number;
  limit: number;
}

export const ORDERS_PAGE_SIZE = 20;

export function parseListOrdersQuery(params: URLSearchParams): ParseResult<ListOrdersQueryDto> {
  const q = params.get(ORDER_PARAMS.q)?.trim() || undefined;

  const status = params.get(ORDER_PARAMS.status) || undefined;
  if (status !== undefined && !isOrderStatus(status)) return { ok: false, error: `trạng thái không hợp lệ: ${status}` };

  const payment = params.get(ORDER_PARAMS.payment) || undefined;
  if (payment !== undefined && !isPaymentMethodId(payment)) return { ok: false, error: `thanh toán không hợp lệ: ${payment}` };

  const shipping = params.get(ORDER_PARAMS.shipping) || undefined;
  if (shipping !== undefined && !isShippingMethodId(shipping)) return { ok: false, error: `vận chuyển không hợp lệ: ${shipping}` };

  const sort = params.get(ORDER_PARAMS.sort) || "newest";
  if (!isOrderSortOption(sort)) return { ok: false, error: `sắp xếp không hợp lệ: ${sort}` };

  const pageParam = params.get(ORDER_PARAMS.page);
  const page = pageParam === null ? 1 : Number(pageParam);
  if (!Number.isInteger(page) || page < 1) return { ok: false, error: "trang phải là số nguyên từ 1" };

  return { ok: true, data: { q, status, payment, shipping, sort, page, limit: ORDERS_PAGE_SIZE } };
}

export interface OrderPageDto {
  items: OrderSummaryDto[];
  total: number;
  page: number;
  pageCount: number;
  limit: number;
}

export interface OrderStatsDto {
  total: number;
  byStatus: Record<OrderStatus, number>;
}
