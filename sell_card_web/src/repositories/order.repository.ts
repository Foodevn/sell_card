import "server-only";

import type { PostgrestError } from "@supabase/supabase-js";

import type { PaymentMethodId, ShippingMethodId } from "@/constants/checkout";
import { ORDER_STATUSES, type OrderStatus, type PaymentStatus } from "@/constants/orders";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalize } from "@/lib/text";
import type { Order } from "@/models/order.model";

import {
  ORDER_LISTING_SELECT,
  ORDER_SELECT,
  toOrder,
  toOrderListing,
  type OrderListing,
  type OrderListingRow,
  type OrderRow,
} from "./mappers/order.mapper";

// Repository đơn hàng: tầng DUY NHẤT đọc / ghi dữ liệu đơn (Supabase: orders, order_items, order_events).
//
// Dùng khóa secret (createAdminClient, bỏ qua RLS): người gọi PHẢI kiểm tra quyền trước
// (trang / API quản trị: requireStaff / assertStaff; khách tra cứu: service so khớp mã đơn + số điện thoại).
// Ghi đơn và tồn kho CHỈ qua các hàm Postgres place_order / change_order_status / set_payment_status
// (sql/tcg_shop_schema.sql phần 6) để mọi thay đổi kho nằm trong một giao dịch.

export type { OrderListing } from "./mappers/order.mapper";

export interface FindOrdersFilter {
  q?: string;
  status?: OrderStatus;
  payment?: PaymentMethodId;
  shipping?: ShippingMethodId;
}

// ---- Lỗi nghiệp vụ của hàm Postgres

/** Mã lỗi các hàm ghi đơn báo bằng RAISE EXCEPTION (message = mã, hoặc "MÃ:<listing_id>"). */
export const ORDER_WRITE_ERROR_CODES = [
  "EMPTY_CART",
  "INVALID_QUANTITY",
  "LISTING_UNAVAILABLE",
  "OUT_OF_STOCK",
  "PRICE_CHANGED",
  "TOO_MANY_ORDERS_TODAY",
  "ORDER_NOT_FOUND",
  "INVALID_TRANSITION",
  "TRACKING_REQUIRED",
  "INVALID_PAYMENT_CHANGE",
  "RATE_LIMITED",
  "TOO_MANY_PENDING",
] as const;

export type OrderWriteErrorCode = (typeof ORDER_WRITE_ERROR_CODES)[number];

/** Lỗi nghiệp vụ có kiểu: service đổi sang câu tiếng Việt cho người dùng. */
export class OrderWriteError extends Error {
  constructor(
    readonly code: OrderWriteErrorCode,
    /** Listing gây lỗi (INVALID_QUANTITY, LISTING_UNAVAILABLE, OUT_OF_STOCK). */
    readonly listingId: string | null = null,
  ) {
    super(listingId ? `${code}:${listingId}` : code);
    this.name = "OrderWriteError";
  }
}

function isWriteErrorCode(value: string): value is OrderWriteErrorCode {
  return (ORDER_WRITE_ERROR_CODES as readonly string[]).includes(value);
}

/** Lỗi từ rpc(): mã nghiệp vụ đã biết -> OrderWriteError, còn lại (mạng, ràng buộc...) -> Error thường. */
function writeError(error: PostgrestError): Error {
  const match = /^([A-Z_]+)(?::(.+))?$/.exec(error.message);
  if (match && isWriteErrorCode(match[1])) return new OrderWriteError(match[1], match[2] ?? null);
  return new Error(`Ghi đơn hàng thất bại: ${error.message}`, { cause: error });
}

function readError(error: PostgrestError): Error {
  return new Error(`Đọc đơn hàng thất bại: ${error.message}`, { cause: error });
}

/** PostgREST không thấy hàm: database thiếu phần 6b của sql/tcg_shop_schema.sql. Shop vẫn bán được, chỉ thiếu giới hạn. */
const FUNCTION_MISSING = "PGRST202";
const warnNoLimits = () => console.warn("[orders] chưa có giới hạn số lần đặt / tra cứu: chạy riêng phần 6 của sql/tcg_shop_schema.sql (không chạy cả file, sẽ xóa dữ liệu).");

// ---- Đọc

/** Supabase trả tối đa 1000 dòng mỗi lần (max rows mặc định): đọc từng trang cho tới hết. */
const PAGE_SIZE = 1000;

interface OrderWhere {
  status?: OrderStatus;
  payment?: PaymentMethodId;
  shipping?: ShippingMethodId;
  userId?: string;
}

async function selectOrders(where: OrderWhere): Promise<Order[]> {
  const supabase = createAdminClient();
  const rows: OrderRow[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    let query = supabase.from("orders").select(ORDER_SELECT);
    if (where.status) query = query.eq("status", where.status);
    if (where.payment) query = query.eq("payment_method", where.payment);
    if (where.shipping) query = query.eq("shipping_method", where.shipping);
    if (where.userId) query = query.eq("user_id", where.userId);

    const { data, error } = await query
      .order("created_at", { ascending: false })
      .order("order_code", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw readError(error);

    rows.push(...data);
    if (data.length < PAGE_SIZE) break;
  }

  return rows.map(toOrder);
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

// ---- Ghi

/** Tham số của hàm place_order (sql/tcg_shop_schema.sql phần 6). Dùng `type` để gán được vào kiểu Json. */
export type PlaceOrderPayload = {
  user_id: string | null;
  recipient: { full_name: string; phone: string; email: string | null; province: string; address: string };
  customer_note: string | null;
  shipping_method: ShippingMethodId;
  payment_method: PaymentMethodId;
  shipping_fee: number;
  insurance_fee: number;
  /** Tạm tính server đã dùng để tính bảo hiểm; lệch giá trong DB thì hàm báo PRICE_CHANGED. */
  expected_subtotal: number;
  lines: Array<{ listing_id: string; quantity: number }>;
};

export const orderRepository = {
  async findMany(filter: FindOrdersFilter): Promise<Order[]> {
    const orders = await selectOrders({ status: filter.status, payment: filter.payment, shipping: filter.shipping });
    const keyword = filter.q;
    return keyword ? orders.filter((order) => matchesKeyword(order, keyword)) : orders;
  },

  async findAll(): Promise<Order[]> {
    return selectOrders({});
  },

  async findByCode(code: string): Promise<Order | null> {
    const { data, error } = await createAdminClient()
      .from("orders")
      .select(ORDER_SELECT)
      .eq("order_code", code)
      .maybeSingle();
    if (error) throw readError(error);
    return data ? toOrder(data) : null;
  },

  async findByUser(userId: string): Promise<Order[]> {
    return selectOrders({ userId });
  },

  /** Số đơn theo trạng thái (đếm ở database, không tải đơn về). */
  async countByStatus(): Promise<Record<OrderStatus, number>> {
    const supabase = createAdminClient();
    const results = await Promise.all(
      ORDER_STATUSES.map((status) =>
        supabase.from("orders").select("order_code", { count: "exact", head: true }).eq("status", status),
      ),
    );
    const counts = {} as Record<OrderStatus, number>;
    ORDER_STATUSES.forEach((status, index) => {
      const { count, error } = results[index];
      if (error) throw readError(error);
      counts[status] = count ?? 0;
    });
    return counts;
  },

  /**
   * Giá và tồn kho hiện tại của các listing (kể cả listing / sản phẩm đã ẩn, để báo "ngừng bán").
   * Listing đã bị xóa hẳn thì không có trong kết quả.
   */
  async findListings(listingIds: string[]): Promise<OrderListing[]> {
    if (listingIds.length === 0) return [];
    const { data, error } = await createAdminClient()
      .from("listings")
      .select(ORDER_LISTING_SELECT)
      .in("id", listingIds);
    if (error) throw readError(error);
    return (data satisfies OrderListingRow[]).map(toOrderListing);
  },

  /**
   * Đặt đơn (giữ hàng, chưa trừ kho). Trả về mã đơn. Lỗi nghiệp vụ: OrderWriteError.
   * client: mã băm IP để giới hạn số đơn, null thì chỉ giới hạn theo số điện thoại.
   */
  async placeOrder(payload: PlaceOrderPayload, client: string | null): Promise<string> {
    const supabase = createAdminClient();
    let { data, error } = await supabase.rpc("place_order_guarded", { p_order: payload, p_client: client });
    if (error?.code === FUNCTION_MISSING) {
      warnNoLimits();
      ({ data, error } = await supabase.rpc("place_order", { p_order: payload }));
    }
    if (error) throw writeError(error);
    if (!data) throw new Error("Ghi đơn hàng thất bại: database không trả về mã đơn.");
    return data;
  },

  /** Ghi nhận một lần tra cứu; false nếu người này đã tra quá nhiều. */
  async allowLookup(client: string): Promise<boolean> {
    const { data, error } = await createAdminClient().rpc("hit_rate_limit", {
      p_key: `lookup:${client}`,
      p_limit: 20,
      p_window_seconds: 600,
    });
    if (error?.code === FUNCTION_MISSING) {
      warnNoLimits();
      return true;
    }
    if (error) throw readError(error);
    return data;
  },

  /** Đổi trạng thái đơn (kho được trừ / trả trong hàm Postgres). Lỗi nghiệp vụ: OrderWriteError. */
  async changeStatus(code: string, status: OrderStatus, note: string | null, trackingNumber: string | null): Promise<void> {
    const { error } = await createAdminClient().rpc("change_order_status", {
      p_code: code,
      p_status: status,
      p_note: note,
      p_tracking: trackingNumber,
    });
    if (error) throw writeError(error);
  },

  /** Đã nhận tiền / đã hoàn tiền. Lỗi nghiệp vụ: OrderWriteError. */
  async setPaymentStatus(code: string, status: Extract<PaymentStatus, "paid" | "refunded">): Promise<void> {
    const { error } = await createAdminClient().rpc("set_payment_status", { p_code: code, p_status: status });
    if (error) throw writeError(error);
  },
};
