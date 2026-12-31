import type { PaymentMethodId, ShippingMethodId } from "@shared/constants/checkout";
import { ORDER_STATUSES, type OrderStatus, type PaymentStatus } from "@shared/constants/orders";
import { orderStockNote } from "@shared/lib/auto-notes";
import { normalize } from "@shared/lib/text";
import { MAX_ORDER_LINE_QUANTITY } from "@shared/models/dto/order.dto";
import type { Order, OrderRecipient } from "@shared/models/order.model";

import { execute, select, selectOne, transaction, type Db } from "../db/pool";
import { todayInVietnam } from "../lib/time";
import {
  toOrder,
  toOrderListing,
  type OrderEventRow,
  type OrderItemRow,
  type OrderListing,
  type OrderListingRow,
  type OrderRow,
} from "./mappers/order.mapper";
import { hitRateLimit } from "./rate-limit.repository";

// Repository đơn hàng: nơi DUY NHẤT đọc / ghi orders, order_items, order_events và tồn kho theo đơn.
//
// Mỗi thao tác ghi là một giao dịch: khóa đơn, khóa các listing theo thứ tự id (hai đơn cùng mua nhiều món
// không chờ nhau vòng tròn), kiểm tra lại, rồi mới sửa. Không bán vượt tồn kho kể cả khi nhiều người đặt cùng lúc.
// Người gọi phải kiểm tra quyền trước.

export type { OrderListing } from "./mappers/order.mapper";

// ---- Lỗi nghiệp vụ

export type OrderWriteErrorCode =
  | "EMPTY_CART"
  | "INVALID_QUANTITY"
  | "LISTING_UNAVAILABLE"
  | "OUT_OF_STOCK"
  | "PRICE_CHANGED"
  | "TOO_MANY_ORDERS_TODAY"
  | "ORDER_NOT_FOUND"
  | "INVALID_TRANSITION"
  | "TRACKING_REQUIRED"
  | "INVALID_PAYMENT_CHANGE"
  | "RATE_LIMITED"
  | "TOO_MANY_PENDING";

/** Ném ra trong giao dịch thì mọi thay đổi được hủy; service đổi sang câu cho người dùng. */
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

// ---- Đọc

export interface FindOrdersFilter {
  q?: string;
  status?: OrderStatus;
  payment?: PaymentMethodId;
  shipping?: ShippingMethodId;
}

/** Điều kiện lọc: tên cột -> giá trị, bỏ qua undefined. Tên cột luôn viết sẵn trong code. */
async function selectOrders(where: Record<string, string | undefined> = {}): Promise<Order[]> {
  const conditions = Object.entries(where).filter(([, value]) => value !== undefined);
  const orders = await select<OrderRow>(
    `SELECT id, order_code, user_id, status, ship_name, ship_phone, ship_email, ship_province, ship_address, customer_note,
            shipping_method, tracking_number, subtotal, shipping_fee, insurance_fee, total, payment_method, payment_status, created_at
     FROM orders
     ${conditions.length > 0 ? `WHERE ${conditions.map(([column]) => `${column} = ?`).join(" AND ")}` : ""}
     ORDER BY created_at DESC, order_code DESC`,
    conditions.map(([, value]) => value),
  );
  if (orders.length === 0) return [];

  const ids = orders.map((order) => order.id);
  const [items, events] = await Promise.all([
    select<OrderItemRow>(
      `SELECT i.order_id, i.listing_id, i.product_id, i.product_name, i.spec, i.card_condition, i.grade_label, i.unit_price, i.quantity,
              s.release_date
       FROM order_items i
       JOIN products p       ON p.id = i.product_id
       LEFT JOIN card_sets s ON s.id = p.set_id
       WHERE i.order_id IN (?)
       ORDER BY i.id`,
      [ids],
    ),
    select<OrderEventRow>("SELECT order_id, status, note, created_at FROM order_events WHERE order_id IN (?) ORDER BY created_at, id", [ids]),
  ]);
  const itemsOf = Map.groupBy(items, (item) => item.order_id);
  const eventsOf = Map.groupBy(events, (event) => event.order_id);
  return orders.map((order) => toOrder(order, itemsOf.get(order.id) ?? [], eventsOf.get(order.id) ?? []));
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

export interface NewOrder {
  userId: string | null;
  recipient: OrderRecipient;
  customerNote: string | null;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  shippingFeeVnd: number;
  insuranceVnd: number;
  /** Tạm tính service đã dùng để tính bảo hiểm; lệch giá trong database thì báo PRICE_CHANGED. */
  expectedSubtotalVnd: number;
  /** Mỗi listing một dòng. */
  lines: Array<{ listingId: string; quantity: number }>;
}

/** Một IP: tối đa 5 đơn / 10 phút và 20 đơn / ngày. */
const ORDER_LIMITS = [
  { limit: 5, windowSeconds: 600 },
  { limit: 20, windowSeconds: 86_400 },
] as const;
/** Đơn chờ xác nhận đang giữ hàng, nên mỗi số điện thoại chỉ được giữ bấy nhiêu đơn. */
const MAX_PENDING_PER_PHONE = 3;
const MAX_ORDERS_PER_DAY = 999;

/** So sánh theo mã ký tự, giống nhau ở mọi nơi khóa listing. */
const byListingId = (a: { listingId: string }, b: { listingId: string }) => (a.listingId < b.listingId ? -1 : 1);

interface LockedListing {
  id: string;
  product_id: string;
  price: number;
  stock: number;
  reserved: number;
  card_condition: string | null;
  product_name: string;
  language: string;
  grade_label: string | null;
  category: string;
  type_name: string;
  set_code: string | null;
  card_number: string | null;
}

/** Khóa listing rồi đọc kèm thông tin sản phẩm để chụp lại vào đơn. null: không còn bán. */
async function lockListing(id: string, tx: Db): Promise<LockedListing | null> {
  const locked = await selectOne("SELECT id FROM listings WHERE id = ? FOR UPDATE", [id], tx);
  if (!locked) return null;
  return selectOne<LockedListing>(
    `SELECT l.id, l.product_id, l.price, l.stock, l.reserved, l.card_condition,
            p.name AS product_name, p.language, CONCAT(p.grading_company, ' ', p.grade_score) AS grade_label,
            t.category, t.name AS type_name, s.code AS set_code, c.card_number
     FROM listings l
     JOIN products p       ON p.id = l.product_id
     JOIN product_types t  ON t.id = p.type_id
     LEFT JOIN card_sets s ON s.id = p.set_id
     LEFT JOIN cards c     ON c.id = p.card_id
     WHERE l.id = ? AND l.is_active AND p.is_active`,
    [id],
    tx,
  );
}

/** Dòng thông số lưu trong đơn, giống cardSpecLine() trong shared/src/lib/card.ts (tên loại phụ kiện bằng tiếng Việt). */
function specLine(listing: LockedListing): string {
  if (listing.category === "accessory") return listing.type_name;
  const number = listing.card_number ?? "";
  const setCode = listing.set_code ?? "";
  return [number.startsWith(setCode) ? "" : setCode, number, listing.language].filter(Boolean).join(" · ");
}

/** Mã đơn: CV + ngày đặt (yymmdd, giờ VN) + số thứ tự trong ngày. Dòng đếm bị khóa tới hết giao dịch nên không trùng số. */
async function nextOrderCode(tx: Db): Promise<string> {
  const day = todayInVietnam();
  await execute("INSERT INTO order_code_counters (day, last_number) VALUES (?, 0) ON DUPLICATE KEY UPDATE last_number = last_number", [day], tx);
  const counter = await selectOne<{ last_number: number }>("SELECT last_number FROM order_code_counters WHERE day = ? FOR UPDATE", [day], tx);
  const number = (counter?.last_number ?? 0) + 1;
  if (number > MAX_ORDERS_PER_DAY) throw new OrderWriteError("TOO_MANY_ORDERS_TODAY");
  await execute("UPDATE order_code_counters SET last_number = ? WHERE day = ?", [number, day], tx);
  return `CV${day.slice(2).replaceAll("-", "")}-${String(number).padStart(3, "0")}`;
}

async function insertOrder(order: NewOrder, tx: Db): Promise<string> {
  if (order.lines.length === 0) throw new OrderWriteError("EMPTY_CART");

  const lines: Array<{ listing: LockedListing; quantity: number }> = [];
  for (const { listingId, quantity } of [...order.lines].sort(byListingId)) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ORDER_LINE_QUANTITY) {
      throw new OrderWriteError("INVALID_QUANTITY", listingId);
    }
    const listing = await lockListing(listingId, tx);
    if (!listing) throw new OrderWriteError("LISTING_UNAVAILABLE", listingId);
    if (listing.stock - listing.reserved < quantity) throw new OrderWriteError("OUT_OF_STOCK", listingId);
    lines.push({ listing, quantity });
  }

  const subtotal = lines.reduce((sum, { listing, quantity }) => sum + listing.price * quantity, 0);
  if (subtotal !== order.expectedSubtotalVnd) throw new OrderWriteError("PRICE_CHANGED");

  const code = await nextOrderCode(tx);
  const { recipient } = order;
  const { insertId: orderId } = await execute(
    `INSERT INTO orders (order_code, user_id, ship_name, ship_phone, ship_email, ship_province, ship_address, customer_note,
                         shipping_method, subtotal, shipping_fee, insurance_fee, total, payment_method)
     VALUES (?)`,
    [
      [
        code,
        order.userId,
        recipient.fullName,
        recipient.phone,
        recipient.email,
        recipient.province,
        recipient.address,
        order.customerNote,
        order.shippingMethod,
        subtotal,
        order.shippingFeeVnd,
        order.insuranceVnd,
        subtotal + order.shippingFeeVnd + order.insuranceVnd,
        order.paymentMethod,
      ],
    ],
    tx,
  );

  await execute(
    `INSERT INTO order_items (order_id, listing_id, product_id, product_name, spec, card_condition, grade_label, unit_price, quantity)
     VALUES ?`,
    [
      lines.map(({ listing, quantity }) => [
        orderId,
        listing.id,
        listing.product_id,
        listing.product_name,
        specLine(listing),
        listing.card_condition,
        listing.grade_label,
        listing.price,
        quantity,
      ]),
    ],
    tx,
  );

  // Giữ hàng: chưa trừ kho tới khi shop xác nhận.
  for (const { listing, quantity } of lines) {
    await execute("UPDATE listings SET reserved = reserved + ? WHERE id = ?", [quantity, listing.id], tx);
  }
  await execute("INSERT INTO order_events (order_id, status) VALUES (?, 'pending')", [orderId], tx);
  return code;
}

/**
 * Các bước chuyển trạng thái và việc làm với kho:
 *   pending  -> packing    : shop xác nhận, trừ kho và bỏ giữ hàng, ghi 'sale'
 *   packing  -> shipping   : bắt buộc mã vận đơn
 *   shipping -> delivered  : đơn COD tự chuyển sang đã thanh toán
 *   pending  -> cancelled  : bỏ giữ hàng
 *   packing  -> cancelled, shipping / delivered -> returned : trả lại kho, ghi 'return'
 */
const TRANSITIONS: Partial<Record<`${OrderStatus}>${OrderStatus}`, keyof typeof STOCK_EFFECTS | null>> = {
  "pending>packing": "sell",
  "packing>shipping": null,
  "shipping>delivered": null,
  "pending>cancelled": "release",
  "packing>cancelled": "restock",
  "shipping>returned": "restock",
  "delivered>returned": "restock",
};

/** Mỗi món trong đơn làm tồn kho và số đang giữ thay đổi thế nào (nhân với số lượng). */
const STOCK_EFFECTS = {
  sell: { stock: -1, reserved: -1 },
  release: { stock: 0, reserved: -1 },
  restock: { stock: 1, reserved: 0 },
} as const;

interface LockedOrder {
  id: number;
  status: OrderStatus;
  payment_method: PaymentMethodId;
  payment_status: PaymentStatus;
}

async function lockOrder(code: string, tx: Db): Promise<LockedOrder> {
  const order = await selectOne<LockedOrder>("SELECT id, status, payment_method, payment_status FROM orders WHERE order_code = ? FOR UPDATE", [code], tx);
  if (!order) throw new OrderWriteError("ORDER_NOT_FOUND");
  return order;
}

export const orderRepository = {
  async findMany(filter: FindOrdersFilter): Promise<Order[]> {
    const orders = await selectOrders({ status: filter.status, payment_method: filter.payment, shipping_method: filter.shipping });
    const keyword = filter.q;
    return keyword ? orders.filter((order) => matchesKeyword(order, keyword)) : orders;
  },

  async findByCode(code: string): Promise<Order | null> {
    return (await selectOrders({ order_code: code }))[0] ?? null;
  },

  async findByUser(userId: string): Promise<Order[]> {
    return selectOrders({ user_id: userId });
  },

  /** Số đơn theo trạng thái (đếm ở database, không tải đơn về). */
  async countByStatus(): Promise<Record<OrderStatus, number>> {
    const rows = await select<{ status: OrderStatus; count: number }>("SELECT status, COUNT(*) AS count FROM orders GROUP BY status");
    const counts = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0])) as Record<OrderStatus, number>;
    for (const { status, count } of rows) counts[status] = count;
    return counts;
  },

  /**
   * Giá và tồn kho hiện tại của các listing (kể cả listing / sản phẩm đã ẩn, để báo "ngừng bán").
   * Listing đã bị xóa hẳn thì không có trong kết quả.
   */
  async findListings(listingIds: string[]): Promise<OrderListing[]> {
    if (listingIds.length === 0) return [];
    const rows = await select<OrderListingRow>(
      `SELECT l.id, l.price, l.stock, l.reserved, l.is_active, p.is_active AS product_is_active, p.name AS product_name
       FROM listings l JOIN products p ON p.id = l.product_id
       WHERE l.id IN (?)`,
      [listingIds],
    );
    return rows.map(toOrderListing);
  },

  /**
   * Đặt đơn (giữ hàng, chưa trừ kho). Trả về mã đơn. Lỗi nghiệp vụ: OrderWriteError.
   * Đơn bị từ chối (hết hàng, giá đổi...) thì lượt đếm giới hạn cũng hoàn lại, khách không bị trừ oan.
   * @param client Mã băm IP để giới hạn số đơn, null thì chỉ giới hạn theo số điện thoại.
   */
  async placeOrder(order: NewOrder, client: string | null): Promise<string> {
    const { phone } = order.recipient;
    return transaction(
      async (tx) => {
        for (const { limit, windowSeconds } of client === null ? [] : ORDER_LIMITS) {
          if (!(await hitRateLimit(`order:${client}`, limit, windowSeconds, tx))) throw new OrderWriteError("RATE_LIMITED");
        }
        const pending = await selectOne<{ count: number }>(
          "SELECT COUNT(*) AS count FROM orders WHERE ship_phone = ? AND status = 'pending'",
          [phone],
          tx,
        );
        if ((pending?.count ?? 0) >= MAX_PENDING_PER_PHONE) throw new OrderWriteError("TOO_MANY_PENDING");
        return insertOrder(order, tx);
      },
      // Hai đơn cùng số điện thoại gửi cùng lúc phải đếm lần lượt.
      `order-phone:${phone}`,
    );
  },

  /** Đổi trạng thái đơn, kèm trừ / trả kho. Lỗi nghiệp vụ: OrderWriteError. */
  async changeStatus(code: string, status: OrderStatus, note: string | null, trackingNumber: string | null): Promise<void> {
    await transaction(async (tx) => {
      const order = await lockOrder(code, tx);
      const stockAction = TRANSITIONS[`${order.status}>${status}`];
      if (stockAction === undefined) throw new OrderWriteError("INVALID_TRANSITION");
      if (status === "shipping" && !trackingNumber?.trim()) throw new OrderWriteError("TRACKING_REQUIRED");

      if (stockAction) {
        const lines = await select<{ listingId: string; quantity: number }>(
          "SELECT listing_id AS listingId, SUM(quantity) AS quantity FROM order_items WHERE order_id = ? GROUP BY listing_id",
          [order.id],
          tx,
        );
        const effect = STOCK_EFFECTS[stockAction];
        for (const { listingId, quantity } of lines.sort(byListingId)) {
          await execute(
            "UPDATE listings SET stock = stock + ?, reserved = reserved + ? WHERE id = ?",
            [effect.stock * quantity, effect.reserved * quantity, listingId],
            tx,
          );
        }
        if (stockAction !== "release") {
          const selling = stockAction === "sell";
          const stockNote = orderStockNote(selling ? "Đơn" : status === "cancelled" ? "Hủy đơn" : "Hoàn đơn", code);
          await execute(
            "INSERT INTO inventory_transactions (listing_id, type, quantity, order_id, note) VALUES ?",
            [lines.map(({ listingId, quantity }) => [listingId, selling ? "sale" : "return", selling ? -quantity : quantity, order.id, stockNote])],
            tx,
          );
        }
      }

      await execute("UPDATE orders SET status = ? WHERE id = ?", [status, order.id], tx);
      if (status === "shipping") {
        await execute("UPDATE orders SET tracking_number = ? WHERE id = ?", [trackingNumber?.trim(), order.id], tx);
      }
      if (status === "delivered" && order.payment_method === "cod") {
        await execute("UPDATE orders SET payment_status = 'paid', paid_at = UTC_TIMESTAMP(3) WHERE id = ?", [order.id], tx);
      }
      await execute("INSERT INTO order_events (order_id, status, note) VALUES (?, ?, ?)", [order.id, status, note?.trim() || null], tx);
    });
  },

  /**
   * Nhân viên ghi nhận tiền. Lỗi nghiệp vụ: OrderWriteError.
   *   paid     : đơn chưa thanh toán, không phải COD, chưa hủy / hoàn (COD tự chuyển khi giao xong)
   *   refunded : đơn đã thanh toán và đã hủy / hoàn
   */
  async setPaymentStatus(code: string, status: Extract<PaymentStatus, "paid" | "refunded">): Promise<void> {
    await transaction(async (tx) => {
      const order = await lockOrder(code, tx);
      const closed = order.status === "cancelled" || order.status === "returned";
      if (status === "paid" && order.payment_status === "unpaid" && order.payment_method !== "cod" && !closed) {
        await execute("UPDATE orders SET payment_status = 'paid', paid_at = UTC_TIMESTAMP(3) WHERE id = ?", [order.id], tx);
      } else if (status === "refunded" && order.payment_status === "paid" && closed) {
        await execute("UPDATE orders SET payment_status = 'refunded' WHERE id = ?", [order.id], tx);
      } else {
        throw new OrderWriteError("INVALID_PAYMENT_CHANGE");
      }
    });
  },
};
