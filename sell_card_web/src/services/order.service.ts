import "server-only";

import { cache } from "react";

import { SHIPPING_INSURANCE_RATE, SHIPPING_METHOD_LABELS, SHIPPING_METHODS } from "@/constants/checkout";
import type { OrderSortOption, OrderStatus } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import type { ErrorText } from "@/i18n/types";
import { getCurrentProfile, isStaffRole, requireStaff } from "@/lib/auth/session";
import { CONFIRMED_NOTE, handedOverNote } from "@/lib/auto-notes";
import { toCardSummaryDto } from "@/models/dto/card.dto";
import {
  MAX_ORDER_LINE_QUANTITY,
  type CartLineStatusDto,
  type OrderViewContext,
  toOrderDetailDto,
  toOrderSummaryDto,
  toOrderTrackingDto,
  type ListOrdersQueryDto,
  type OrderDetailDto,
  type OrderItemArtDto,
  type OrderLookupDto,
  type OrderPageDto,
  type OrderStatsDto,
  type OrderStatusChangeDto,
  type OrderSummaryDto,
  type OrderTrackingDto,
  type PaymentChangeStatus,
  type PlaceOrderDto,
} from "@/models/dto/order.dto";
import type { Order } from "@/models/order.model";
import { cardRepository } from "@/repositories/card.repository";
import { OrderWriteError, orderRepository, type OrderListing } from "@/repositories/order.repository";

// Service đơn hàng: đặt đơn, danh sách / chi tiết / xử lý đơn cho quản trị, tra cứu và xác nhận đơn cho khách.
//
// Repository đọc bằng khóa secret (bỏ qua RLS) nên service tự kiểm quyền trước khi đọc, kể cả khi trang đã kiểm:
//   - listOrders, getStats, getOrder: chỉ nhân viên (chưa đăng nhập: về trang đăng nhập; không phải nhân viên: 404).
//   - listOrdersByUser: chính chủ tài khoản hoặc nhân viên, người khác nhận mảng rỗng.
//   - lookupOrder (mã đơn + số điện thoại), getOrderConfirmation (không trả người nhận), placeOrder: công khai.
//   - changeStatus, setPaymentStatus: Route Handler đã assertStaff() trước khi gọi.

/** cache(): nhiều lần gọi trong cùng một lần render chỉ đọc phiên một lần. */
const ensureStaff = cache((nextPath: string) => requireStaff(nextPath));
const currentProfile = cache(getCurrentProfile);

/**
 * Kết quả thao tác ghi. Lỗi nghiệp vụ trả về câu cho người dùng (chưa chọn ngôn ngữ, xem ErrorText), kèm loại lỗi để controller chọn mã HTTP:
 * invalid = dữ liệu gửi lên sai (400), conflict = trạng thái hiện tại không cho phép (409), not-found = không có đơn (404).
 * Lỗi hệ thống (mất kết nối, thiếu cấu hình...) thì ném ra.
 */
export type OrderActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      reason: "invalid" | "conflict" | "not-found" | "too-many";
      error: ErrorText;
      /** Chỉ khi đặt đơn mà giá đã đổi: giá hiện tại theo listingId, để giỏ hàng cập nhật rồi khách đặt lại. */
      currentPrices?: Record<string, number>;
    };

const SORTERS: Record<OrderSortOption, (a: Order, b: Order) => number> = {
  newest: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  oldest: (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  "total-desc": (a, b) => b.totalVnd - a.totalVnd,
};

/** Các bước chuyển trạng thái trang quản trị cho phép (trùng hàm change_order_status). */
const NEXT_STATUSES: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["packing", "cancelled"],
  packing: ["shipping", "cancelled"],
  shipping: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

/**
 * Bước chuyển làm đổi số bán được trên danh mục: xác nhận (trừ kho, bỏ giữ hàng), hủy (bỏ giữ hàng / trả kho),
 * hoàn trả (trả kho). Đang giao, đã giao không đổi kho.
 */
const STOCK_CHANGING_STATUSES: readonly OrderStatus[] = ["packing", "cancelled", "returned"];

/** Ảnh thẻ của từng dòng sản phẩm, lấy từ danh mục hiện tại (null nếu sản phẩm đã bị gỡ). */
async function artLookup(order: Order): Promise<(cardId: string) => OrderItemArtDto | null> {
  const cardIds = [...new Set(order.items.map((item) => item.cardId))];
  const cards = await Promise.all(cardIds.map((cardId) => cardRepository.findById(cardId)));
  const arts = new Map<string, OrderItemArtDto>();
  for (const card of cards) {
    if (!card) continue;
    const { id, name, productType, setCode, setName, number, rarity, language, art, finish, grade, imageUrl } =
      toCardSummaryDto(card);
    arts.set(id, { id, name, productType, setCode, setName, number, rarity, language, art, finish, grade, imageUrl });
  }
  return (cardId) => arts.get(cardId) ?? null;
}

async function viewContext(order: Order): Promise<OrderViewContext> {
  const [artOf, today] = await Promise.all([artLookup(order), cardRepository.today()]);
  return { artOf, today };
}

/** Bảo hiểm vận chuyển: đúng công thức form thanh toán đang hiện cho khách (làm tròn tới nghìn đồng). */
function insuranceFee(subtotalVnd: number, insured: boolean): number {
  return insured ? Math.round((subtotalVnd * SHIPPING_INSURANCE_RATE) / 1000) * 1000 : 0;
}

/** Gộp các dòng trùng listing (cộng số lượng, giữ giá khách thấy ở dòng đầu). */
function mergeLines(lines: PlaceOrderDto["lines"]): PlaceOrderDto["lines"] {
  const merged = new Map<string, PlaceOrderDto["lines"][number]>();
  for (const line of lines) {
    const existing = merged.get(line.listingId);
    merged.set(line.listingId, existing ? { ...existing, quantity: existing.quantity + line.quantity } : { ...line });
  }
  return [...merged.values()];
}

/** Tên để nhắc trong câu báo lỗi. */
function productLabel(listing: OrderListing | undefined): ErrorText {
  const name = listing?.productName;
  return ({ order }) => (name ? order.product(name) : order.someProduct);
}

/** Kiểm tra từng dòng với listing hiện tại: còn bán, đủ hàng, giá còn như khách thấy. */
function checkLines(
  lines: PlaceOrderDto["lines"],
  listings: Map<string, OrderListing>,
): { reason: "invalid" | "conflict"; error: ErrorText; currentPrices?: Record<string, number> } | null {
  const tooMany = lines.find((line) => line.quantity > MAX_ORDER_LINE_QUANTITY);
  if (tooMany) {
    const name = productLabel(listings.get(tooMany.listingId));
    return { reason: "invalid", error: (t) => t.order.maxEach(name(t), MAX_ORDER_LINE_QUANTITY) };
  }

  const problems: ErrorText[] = [];
  const priceChanges: ErrorText[] = [];
  for (const line of lines) {
    const listing = listings.get(line.listingId);
    const name = productLabel(listing);
    if (!listing || !listing.onSale) {
      problems.push((t) => t.order.offSale(name(t)));
    } else if (listing.availableQuantity === 0) {
      problems.push((t) => t.order.soldOut(name(t)));
    } else if (listing.availableQuantity < line.quantity) {
      problems.push((t) => t.order.onlyLeft(name(t), listing.availableQuantity));
    } else if (line.priceVnd !== null && line.priceVnd !== listing.priceVnd) {
      const before = line.priceVnd;
      priceChanges.push((t) => t.order.priceNow(name(t), t.format.vnd(listing.priceVnd), t.format.vnd(before)));
    }
  }

  if (problems.length > 0) return { reason: "conflict", error: (t) => [...problems.map((problem) => problem(t)), t.order.thenOrderAgain].join(" ") };
  if (priceChanges.length > 0) {
    // Mọi dòng tới đây đều có listing đang bán (nếu không đã trả lỗi ở trên).
    const currentPrices = Object.fromEntries(
      lines.flatMap((line) => {
        const listing = listings.get(line.listingId);
        return listing ? [[line.listingId, listing.priceVnd] as const] : [];
      }),
    );
    return {
      reason: "conflict",
      error: (t) => t.order.pricesChanged(priceChanges.map((change) => change(t)).join("; ")),
      currentPrices,
    };
  }
  return null;
}

/** Lỗi của hàm place_order (xảy ra khi có người đặt / shop sửa kho đúng lúc này) -> câu cho khách. */
function placeOrderFailure(
  error: OrderWriteError,
  listings: Map<string, OrderListing>,
): { reason: "invalid" | "conflict" | "too-many"; error: ErrorText } {
  const name = productLabel(error.listingId ? listings.get(error.listingId) : undefined);
  switch (error.code) {
    case "EMPTY_CART":
      return { reason: "invalid", error: (t) => t.order.emptyCart };
    case "INVALID_QUANTITY":
      return { reason: "invalid", error: (t) => t.order.quantityOf(name(t), MAX_ORDER_LINE_QUANTITY) };
    case "LISTING_UNAVAILABLE":
      return { reason: "conflict", error: (t) => t.order.justOffSale(name(t)) };
    case "OUT_OF_STOCK":
      return { reason: "conflict", error: (t) => t.order.justSoldOut(name(t)) };
    case "PRICE_CHANGED":
      return { reason: "conflict", error: (t) => t.order.justRepriced };
    case "TOO_MANY_ORDERS_TODAY":
      return { reason: "conflict", error: (t) => t.order.fullToday };
    case "RATE_LIMITED":
      return { reason: "too-many", error: (t) => t.order.rateLimited };
    case "TOO_MANY_PENDING":
      return { reason: "too-many", error: (t) => t.order.tooManyPending };
    default:
      // Mã lỗi của các hàm khác: không thể xảy ra khi đặt đơn.
      throw error;
  }
}

/** Ghi chú cho mốc lịch sử đơn (khách thấy ở trang tra cứu). Lưu bằng tiếng Việt, lúc hiện mới dịch: lib/auto-notes.ts. */
function eventNote(order: Order, change: OrderStatusChangeDto): string | null {
  switch (change.status) {
    case "packing":
      return CONFIRMED_NOTE;
    case "shipping":
      return handedOverNote(SHIPPING_METHOD_LABELS[order.shippingMethod], change.trackingNumber ?? "");
    case "cancelled":
    case "returned":
      return change.reason ?? null;
    default:
      return null;
  }
}

export const orderService = {
  async listOrders(query: ListOrdersQueryDto): Promise<OrderPageDto> {
    await ensureStaff(ROUTES.adminOrders);
    const [orders, today] = await Promise.all([orderRepository.findMany(query), cardRepository.today()]);
    const sorted = [...orders].sort(SORTERS[query.sort]);

    const pageCount = Math.max(1, Math.ceil(sorted.length / query.limit));
    const page = Math.min(query.page, pageCount);
    const start = (page - 1) * query.limit;

    return {
      items: sorted.slice(start, start + query.limit).map((order) => toOrderSummaryDto(order, today)),
      total: sorted.length,
      page,
      pageCount,
      limit: query.limit,
    };
  },

  async getStats(): Promise<OrderStatsDto> {
    await ensureStaff(ROUTES.adminOrders);
    const byStatus = await orderRepository.countByStatus();
    return { total: Object.values(byStatus).reduce((sum, count) => sum + count, 0), byStatus };
  },

  /** Chi tiết đầy đủ cho quản trị (trang chi tiết đơn, phiếu đóng gói). */
  async getOrder(code: string): Promise<OrderDetailDto | null> {
    await ensureStaff(ROUTES.adminOrder(code));
    const order = await orderRepository.findByCode(code);
    return order ? toOrderDetailDto(order, await viewContext(order)) : null;
  },

  /**
   * Đơn của một người dùng (userId = UUID tài khoản), mới trước: trang "Đơn của tôi" và trang chi tiết người dùng.
   * Chỉ chính chủ hoặc nhân viên được xem; chưa đăng nhập / người khác nhận mảng rỗng (trang tự quyết hiển thị gì).
   */
  async listOrdersByUser(userId: string): Promise<OrderSummaryDto[]> {
    const viewer = await currentProfile();
    if (!viewer || (viewer.id !== userId && !isStaffRole(viewer.role))) return [];
    const [orders, today] = await Promise.all([orderRepository.findByUser(userId), cardRepository.today()]);
    return [...orders].sort(SORTERS.newest).map((order) => toOrderSummaryDto(order, today));
  },

  /** Giỏ hàng nằm ở trình duyệt nên có thể đã cũ: trả về món nào ngừng bán, còn mấy cái, giá bao nhiêu. */
  async checkCart(listingIds: string[]): Promise<CartLineStatusDto[]> {
    const found = new Map((await orderRepository.findListings(listingIds)).map((listing) => [listing.listingId, listing]));
    return listingIds.map((listingId) => {
      const listing = found.get(listingId);
      const onSale = listing?.onSale ?? false;
      return {
        listingId,
        onSale,
        available: onSale && listing ? Math.min(Math.max(0, listing.availableQuantity), MAX_ORDER_LINE_QUANTITY) : 0,
        priceVnd: listing?.priceVnd ?? null,
      };
    });
  },

  /** client null (không biết IP): không giới hạn. */
  async allowLookup(client: string | null): Promise<boolean> {
    return client === null || orderRepository.allowLookup(client);
  },

  /** Khách tra cứu: mã đơn và số điện thoại người nhận phải khớp. */
  async lookupOrder({ code, phone }: OrderLookupDto): Promise<OrderTrackingDto | null> {
    const order = await orderRepository.findByCode(code);
    if (!order || order.recipient.phone !== phone) return null;
    return toOrderTrackingDto(order, await viewContext(order), { withRecipient: true });
  },

  /** Trang đặt hàng thành công: chỉ có mã đơn nên không trả thông tin người nhận. */
  async getOrderConfirmation(code: string): Promise<OrderTrackingDto | null> {
    const order = await orderRepository.findByCode(code);
    return order ? toOrderTrackingDto(order, await viewContext(order), { withRecipient: false }) : null;
  },

  /**
   * Đặt đơn (khách vãng lai: userId null; client: mã nhận dạng để giới hạn số đơn, null thì bỏ qua). Giá lấy từ listing hiện tại, không tin giá trình duyệt gửi;
   * giá khách thấy trong giỏ chỉ dùng để báo "giá vừa đổi". Đơn mới chỉ giữ hàng, shop xác nhận mới trừ kho.
   */
  async placeOrder(
    input: PlaceOrderDto,
    { userId, client }: { userId: string | null; client: string | null },
  ): Promise<OrderActionResult<{ code: string }>> {
    const lines = mergeLines(input.lines);
    if (lines.length === 0) return { ok: false, reason: "invalid", error: (t) => t.order.emptyCart };

    const found = await orderRepository.findListings(lines.map((line) => line.listingId));
    const listings = new Map(found.map((listing) => [listing.listingId, listing]));

    const problem = checkLines(lines, listings);
    if (problem) return { ok: false, ...problem };

    const subtotalVnd = lines.reduce((sum, line) => sum + (listings.get(line.listingId)?.priceVnd ?? 0) * line.quantity, 0);
    const shippingFeeVnd = SHIPPING_METHODS.find((method) => method.id === input.shippingMethod)?.feeVnd ?? 0;

    try {
      const code = await orderRepository.placeOrder({
        user_id: userId,
        recipient: {
          full_name: input.recipient.fullName,
          phone: input.recipient.phone,
          email: input.recipient.email,
          province: input.recipient.province,
          address: input.recipient.address,
        },
        customer_note: input.note,
        shipping_method: input.shippingMethod,
        payment_method: input.paymentMethod,
        shipping_fee: shippingFeeVnd,
        insurance_fee: insuranceFee(subtotalVnd, input.insured),
        expected_subtotal: subtotalVnd,
        lines: lines.map((line) => ({ listing_id: line.listingId, quantity: line.quantity })),
      }, client);
      return { ok: true, data: { code } };
    } catch (error) {
      if (error instanceof OrderWriteError) return { ok: false, ...placeOrderFailure(error, listings) };
      throw error;
    }
  },

  /**
   * Nhân viên đổi trạng thái đơn (người gọi phải kiểm tra quyền trước). Ghi chú lịch sử soạn ở đây.
   * stockChanged: tồn kho / số đang giữ đã đổi, cần làm mới cache danh mục.
   */
  async changeStatus(code: string, change: OrderStatusChangeDto): Promise<OrderActionResult<{ stockChanged: boolean }>> {
    const order = await orderRepository.findByCode(code);
    if (!order) return { ok: false, reason: "not-found", error: (t) => t.order.notFound(code) };

    if (!NEXT_STATUSES[order.status].includes(change.status)) {
      return {
        ok: false,
        reason: "conflict",
        error: (t) => t.order.cannotMove(t.orderStatuses[order.status], t.orderStatuses[change.status]),
      };
    }

    try {
      await orderRepository.changeStatus(code, change.status, eventNote(order, change), change.trackingNumber ?? null);
    } catch (error) {
      if (!(error instanceof OrderWriteError)) throw error;
      switch (error.code) {
        case "ORDER_NOT_FOUND":
          return { ok: false, reason: "not-found", error: (t) => t.order.notFound(code) };
        case "INVALID_TRANSITION":
          return { ok: false, reason: "conflict", error: (t) => t.order.changedElsewhere };
        case "TRACKING_REQUIRED":
          return { ok: false, reason: "invalid", error: (t) => t.order.trackingMissing };
        default:
          throw error;
      }
    }

    return { ok: true, data: { stockChanged: STOCK_CHANGING_STATUSES.includes(change.status) } };
  },

  /** Nhân viên ghi nhận đã nhận tiền / đã hoàn tiền (người gọi phải kiểm tra quyền trước). */
  async setPaymentStatus(code: string, status: PaymentChangeStatus): Promise<OrderActionResult<null>> {
    try {
      await orderRepository.setPaymentStatus(code, status);
      return { ok: true, data: null };
    } catch (error) {
      if (!(error instanceof OrderWriteError)) throw error;
      switch (error.code) {
        case "ORDER_NOT_FOUND":
          return { ok: false, reason: "not-found", error: (t) => t.order.notFound(code) };
        case "INVALID_PAYMENT_CHANGE":
          return {
            ok: false,
            reason: "conflict",
            error: (t) => (status === "paid" ? t.order.cannotMarkPaid : t.order.cannotMarkRefunded),
          };
        default:
          throw error;
      }
    }
  },
};
