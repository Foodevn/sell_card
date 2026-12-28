import {
  isCheckoutPaymentMethodId,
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
import { EMAIL_ERROR, isValidEmail, isValidPhone, normalizePhone, PHONE_ERROR } from "@/lib/validation";
import type { Order, OrderItem, OrderRecipient } from "@/models/order.model";

import type { CardSummaryDto, ParseResult } from "./card.dto";

// DTO đơn hàng. Thời điểm gửi ra dạng chuỗi ISO để dùng được ở cả client.
// Có hai bản chi tiết: bản đầy đủ cho quản trị, bản che bớt thông tin cá nhân cho khách tra cứu.

/** Đủ dữ liệu để vẽ ảnh thẻ (CardArt); null nếu sản phẩm đã bị gỡ khỏi danh mục. */
export type OrderItemArtDto = Pick<
  CardSummaryDto,
  "id" | "name" | "productType" | "setCode" | "setName" | "number" | "rarity" | "language" | "art" | "finish" | "grade" | "imageUrl"
>;

export interface OrderItemDto extends Omit<OrderItem, "releaseDate"> {
  /** Hàng đặt trước chưa phát hành: ngày phát hành (YYYY-MM-DD); null nếu giao được ngay. */
  preorderReleaseDate: string | null;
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
  /** Ngày phát hành muộn nhất trong đơn (YYYY-MM-DD), null nếu không có hàng đặt trước. */
  preorderReleaseDate: string | null;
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
  /** Ngày phát hành muộn nhất trong đơn: cả đơn chỉ giao được từ ngày này. null nếu không có hàng đặt trước. */
  preorderReleaseDate: string | null;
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

const preorderDate = (item: OrderItem, today: string) =>
  item.releaseDate !== null && item.releaseDate > today ? item.releaseDate : null;

function latestPreorderDate(order: Order, today: string): string | null {
  return order.items.reduce<string | null>((latest, item) => {
    const date = preorderDate(item, today);
    return date !== null && (latest === null || date > latest) ? date : latest;
  }, null);
}

/** @param today Hôm nay theo giờ Việt Nam (YYYY-MM-DD), để biết hàng đã phát hành chưa. */
export function toOrderSummaryDto(order: Order, today: string): OrderSummaryDto {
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
    preorderReleaseDate: latestPreorderDate(order, today),
    createdAt: order.createdAt.toISOString(),
  };
}

/** Dữ liệu ngoài đơn mà bản chi tiết cần: ảnh sản phẩm trong danh mục, ngày hôm nay (giờ Việt Nam). */
export interface OrderViewContext {
  artOf: (cardId: string) => OrderItemArtDto | null;
  today: string;
}

function toBaseDto(order: Order, { artOf, today }: OrderViewContext): OrderBaseDto {
  return {
    code: order.code,
    items: order.items.map(({ releaseDate, ...item }) => ({
      ...item,
      preorderReleaseDate: preorderDate({ releaseDate, ...item }, today),
      lineTotalVnd: item.priceVnd * item.quantity,
      art: artOf(item.cardId),
    })),
    preorderReleaseDate: latestPreorderDate(order, today),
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

export function toOrderDetailDto(order: Order, context: OrderViewContext): OrderDetailDto {
  return { ...toBaseDto(order, context), userId: order.userId, recipient: order.recipient, customerNote: order.customerNote };
}

/** "0900541187" -> "0900 *** 187" */
function maskPhone(phone: string): string {
  return phone.length >= 7 ? `${phone.slice(0, 4)} *** ${phone.slice(-3)}` : "***";
}

export function toOrderTrackingDto(
  order: Order,
  context: OrderViewContext,
  { withRecipient }: { withRecipient: boolean },
): OrderTrackingDto {
  return {
    ...toBaseDto(order, context),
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

/** Số điện thoại lưu trong đơn: bỏ khoảng trắng / dấu chấm / gạch, "+84" đổi thành "0" -> "0901234567". */
export function toLocalPhone(value: string): string {
  return normalizePhone(value).replace(/^\+84/, "0");
}

const ORDER_CODE_ERROR = "Mã đơn có dạng CV261209-042.";

export function parseOrderLookup(input: unknown): ParseResult<OrderLookupDto> {
  const body = (input ?? {}) as Record<string, unknown>;
  const code = normalizeOrderCode(String(body.code ?? ""));
  const phone = String(body.phone ?? "");
  if (!ORDER_CODE_PATTERN.test(code)) return { ok: false, error: ORDER_CODE_ERROR };
  if (!isValidPhone(phone)) return { ok: false, error: PHONE_ERROR };
  return { ok: true, data: { code, phone: toLocalPhone(phone) } };
}

/** Mã đơn trên đường dẫn API (/api/admin/orders/:code). */
export function parseOrderCode(value: string): ParseResult<string> {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Chuỗi % hỏng: để nguyên, bước kiểm tra dạng mã đơn bên dưới sẽ báo lỗi.
  }
  const code = normalizeOrderCode(decoded);
  return ORDER_CODE_PATTERN.test(code) ? { ok: true, data: code } : { ok: false, error: ORDER_CODE_ERROR };
}

// ---- Đặt đơn (POST /api/orders)

/** Số lượng tối đa mỗi dòng: trùng MAX_QUANTITY_PER_LINE (hooks/use-cart.ts) và giới hạn trong hàm place_order. */
export const MAX_ORDER_LINE_QUANTITY = 4;
/** Số dòng tối đa của một đơn: chặn request bất thường. */
const MAX_ORDER_LINES = 50;

// ---- Kiểm tra giỏ hàng (POST /api/cart/check)

/** Tình trạng hiện tại của một món trong giỏ. */
export interface CartLineStatusDto {
  listingId: string;
  /** false: sản phẩm hoặc tình trạng này đã ngừng bán. */
  onSale: boolean;
  /** Số còn mua được, tối đa MAX_ORDER_LINE_QUANTITY (không lộ tồn kho thật). */
  available: number;
  /** null khi không còn sản phẩm. */
  priceVnd: number | null;
}

export function parseCartCheck(input: unknown): ParseResult<string[]> {
  const ids = (input as { listingIds?: unknown } | null)?.listingIds;
  if (!Array.isArray(ids) || ids.length > MAX_ORDER_LINES || !ids.every((id) => typeof id === "string" && id.length <= 200)) {
    return { ok: false, error: "Giỏ hàng không hợp lệ." };
  }
  return { ok: true, data: [...new Set(ids as string[])] };
}

export interface PlaceOrderLineDto {
  listingId: string;
  quantity: number;
  /** Giá khách đang thấy trong giỏ; khác giá hiện tại thì báo khách xem lại giỏ. null: không so. */
  priceVnd: number | null;
}

export interface PlaceOrderDto {
  recipient: OrderRecipient;
  note: string | null;
  lines: PlaceOrderLineDto[];
  shippingMethod: ShippingMethodId;
  /** Khách chọn mua bảo hiểm vận chuyển (ô đánh dấu ở form thanh toán). */
  insured: boolean;
  paymentMethod: PaymentMethodId;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function trimmed(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Chữ bắt buộc, có giới hạn độ dài (khớp độ dài cột trong bảng orders). */
function requiredText(value: unknown, max: number, missing: string, label: string): ParseResult<string> {
  const text = trimmed(value);
  if (!text) return { ok: false, error: missing };
  if (text.length > max) return { ok: false, error: `${label} dài tối đa ${max} ký tự.` };
  return { ok: true, data: text };
}

function parseOrderLine(input: unknown): ParseResult<PlaceOrderLineDto> {
  const line = asRecord(input);
  const listingId = trimmed(line?.listingId);
  if (!line || !listingId || listingId.length > 100) {
    return { ok: false, error: "Giỏ hàng có sản phẩm không hợp lệ. Tải lại trang rồi thử lại." };
  }

  const quantity = line.quantity;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ORDER_LINE_QUANTITY) {
    return { ok: false, error: `Số lượng mỗi sản phẩm từ 1 đến ${MAX_ORDER_LINE_QUANTITY}.` };
  }

  const price = line.priceVnd;
  if (price !== undefined && price !== null && (typeof price !== "number" || !Number.isInteger(price) || price < 0)) {
    return { ok: false, error: "Giỏ hàng có giá không hợp lệ. Tải lại trang rồi thử lại." };
  }

  return { ok: true, data: { listingId, quantity, priceVnd: typeof price === "number" ? price : null } };
}

/** Body của POST /api/orders: PlaceOrderInput (hooks/use-orders.ts), kèm giá khách thấy ở từng dòng. */
export function parsePlaceOrder(input: unknown): ParseResult<PlaceOrderDto> {
  const body = asRecord(input);
  if (!body) return { ok: false, error: "Dữ liệu đặt hàng không hợp lệ." };
  const recipient = asRecord(body.recipient) ?? {};

  // Câu báo lỗi giống form thanh toán (components/cart/checkout-form.tsx).
  const fullName = requiredText(recipient.fullName, 150, "Nhập họ tên người nhận.", "Họ tên");
  if (!fullName.ok) return fullName;

  const phone = toLocalPhone(trimmed(recipient.phone));
  if (!phone) return { ok: false, error: "Nhập số điện thoại để shipper liên hệ." };
  if (!isValidPhone(phone)) return { ok: false, error: PHONE_ERROR };

  const email = trimmed(recipient.email);
  if (email && (!isValidEmail(email) || email.length > 255)) return { ok: false, error: EMAIL_ERROR };

  const province = requiredText(recipient.province, 100, "Nhập tỉnh / thành phố.", "Tỉnh / thành phố");
  if (!province.ok) return province;

  const address = requiredText(recipient.address, 500, "Nhập số nhà, đường, phường / xã.", "Địa chỉ");
  if (!address.ok) return address;

  const note = trimmed(body.note);
  if (note.length > 1000) return { ok: false, error: "Ghi chú dài tối đa 1000 ký tự." };

  if (!Array.isArray(body.lines) || body.lines.length === 0) return { ok: false, error: "Giỏ hàng đang trống." };
  if (body.lines.length > MAX_ORDER_LINES) {
    return { ok: false, error: `Mỗi đơn tối đa ${MAX_ORDER_LINES} sản phẩm khác nhau.` };
  }
  const lines: PlaceOrderLineDto[] = [];
  for (const item of body.lines) {
    const line = parseOrderLine(item);
    if (!line.ok) return line;
    lines.push(line.data);
  }

  const shippingMethod = String(body.shippingMethod ?? "");
  if (!isShippingMethodId(shippingMethod)) return { ok: false, error: "Chọn cách giao hàng." };

  const paymentMethod = String(body.paymentMethod ?? "");
  if (!isCheckoutPaymentMethodId(paymentMethod)) {
    return { ok: false, error: "Shop chưa nhận cách thanh toán này. Tải lại trang rồi chọn cách khác." };
  }

  return {
    ok: true,
    data: {
      recipient: { fullName: fullName.data, phone, email: email || null, province: province.data, address: address.data },
      note: note || null,
      lines,
      shippingMethod,
      insured: body.insured === true,
      paymentMethod,
    },
  };
}

// ---- Quản trị đơn (PATCH /api/admin/orders/:code và /api/admin/orders/:code/payment)

/** Body đổi trạng thái: mã vận đơn khi chuyển sang đang giao, lý do khi hủy / hoàn. */
export interface OrderStatusChangeDto {
  status: OrderStatus;
  trackingNumber?: string;
  reason?: string;
}

/** Mã vận đơn: chữ in hoa, số và . - _ (GHN, GHTK, Viettel Post). Tối đa 50 ký tự như cột tracking_number. */
const TRACKING_NUMBER_PATTERN = /^[A-Z0-9._-]{1,50}$/;

export function parseStatusChange(input: unknown): ParseResult<OrderStatusChangeDto> {
  const body = asRecord(input);
  const status = String(body?.status ?? "");
  if (!body || !isOrderStatus(status)) return { ok: false, error: "Trạng thái đơn không hợp lệ." };

  if (status === "shipping") {
    const trackingNumber = trimmed(body.trackingNumber).replace(/\s/g, "").toUpperCase();
    if (!trackingNumber) return { ok: false, error: "Nhập mã vận đơn trước khi chuyển sang đang giao." };
    if (!TRACKING_NUMBER_PATTERN.test(trackingNumber)) {
      return { ok: false, error: "Mã vận đơn chỉ gồm chữ, số và dấu . - _, tối đa 50 ký tự." };
    }
    return { ok: true, data: { status, trackingNumber } };
  }

  if (status === "cancelled" || status === "returned") {
    const missing = status === "cancelled" ? "Nhập lý do hủy đơn." : "Nhập lý do hoàn trả.";
    const reason = requiredText(body.reason, 500, missing, "Lý do");
    if (!reason.ok) return reason;
    return { ok: true, data: { status, reason: reason.data } };
  }

  return { ok: true, data: { status } };
}

/** Trạng thái thanh toán nhân viên được đặt tay: đã nhận tiền, đã hoàn tiền. */
export type PaymentChangeStatus = Extract<PaymentStatus, "paid" | "refunded">;

export interface PaymentChangeDto {
  status: PaymentChangeStatus;
}

export function parsePaymentChange(input: unknown): ParseResult<PaymentChangeDto> {
  const status = asRecord(input)?.status;
  if (status !== "paid" && status !== "refunded") {
    return { ok: false, error: "Trạng thái thanh toán chỉ nhận paid hoặc refunded." };
  }
  return { ok: true, data: { status } };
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
