import "server-only";

import type { CardCondition } from "@/constants/card-conditions";
import {
  SHIPPING_INSURANCE_RATE,
  SHIPPING_METHOD_LABELS,
  SHIPPING_METHODS,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/constants/checkout";
import type { OrderStatus, PaymentStatus } from "@/constants/orders";
import { SITE } from "@/constants/site";
import { cardSpecLine } from "@/lib/card";
import type { Order, OrderEvent, OrderItem, OrderRecipient } from "@/models/order.model";

import { SAMPLE_CARDS } from "./index";
import { SAMPLE_USERS } from "./users";

// Đơn hàng mẫu (12/11 – 10/12/2026). Sản phẩm lấy từ danh mục mẫu (giá theo listing hiện tại),
// khách lấy từ người dùng mẫu, thêm vài khách đặt không đăng nhập. Địa chỉ là địa chỉ tự đặt.
// Lịch sử đơn được sinh theo trạng thái; mọi mốc đều trước 10/12/2026 10:00.

type ItemRef = [cardId: string, condition: CardCondition | null, quantity: number];

interface Guest {
  fullName: string;
  phone: string;
  email: string | null;
}

interface OrderPlan {
  /** Tên người dùng mẫu (khách có tài khoản) hoặc thông tin khách vãng lai. */
  customer: string | Guest;
  /** Giờ Việt Nam: "2026-11-12 20:15". */
  at: string;
  status: OrderStatus;
  payment: PaymentMethodId;
  shipping: ShippingMethodId;
  items: ItemRef[];
  note?: string;
  /** Lý do hủy / hoàn (ghi vào lịch sử đơn). */
  reason?: string;
  /** Hoàn trả sau khi đã giao (khách gửi lại), thay vì hoàn khi đang giao. */
  returnAfterDelivery?: boolean;
  /** Đơn chuyển khoản chưa nhận được tiền. */
  awaitingTransfer?: boolean;
}

const BOM_HANG = "Khách không nhận hàng, đơn hoàn về shop.";

const PLANS: OrderPlan[] = [
  { customer: "Nguyễn Minh Anh", at: "2026-11-12 20:15", status: "delivered", payment: "momo", shipping: "ghn", items: [["pkm-mew-199", "NM", 1], ["acc-toploader-35pt", null, 2]] },
  { customer: "Hoàng Đức Thịnh", at: "2026-11-14 09:40", status: "delivered", payment: "vietqr", shipping: "ghn", items: [["pkm-sv08-booster-box", null, 1], ["pkm-mew-booster-bundle", null, 2]], note: "Giao giờ hành chính." },
  { customer: "Trịnh Quang Vinh", at: "2026-11-15 22:05", status: "delivered", payment: "vnpay", shipping: "ghn", items: [["pkm-evs-218-psa9", null, 1]] },
  { customer: "Huỳnh Tấn Phát", at: "2026-11-16 15:00", status: "returned", payment: "cod", shipping: "ghtk", items: [["pkm-pre-booster-bundle", null, 2]], reason: BOM_HANG },
  { customer: "Bùi Khánh Linh", at: "2026-11-17 13:30", status: "delivered", payment: "cod", shipping: "ghtk", items: [["pkm-mew-025", "NM", 4], ["pkm-mew-143", "NM", 2], ["acc-sleeve-matte-100", null, 1]] },
  { customer: { fullName: "Phan Thanh Hải", phone: "0900318274", email: null }, at: "2026-11-18 10:12", status: "delivered", payment: "cod", shipping: "viettel-post", items: [["mtg-m10-146", "NM", 4], ["mtg-c21-263", "NM", 1]] },
  { customer: "Dương Thành Long", at: "2026-11-20 19:48", status: "delivered", payment: "zalopay", shipping: "ghn", items: [["op-op05-119", "NM", 1]] },
  { customer: "Phan Nhật Minh", at: "2026-11-21 08:55", status: "delivered", payment: "cod", shipping: "ghtk", items: [["ygo-lob-005", "MP", 1], ["ygo-lob-119", "LP", 1]] },
  { customer: "Vũ Thảo Vy", at: "2026-11-22 21:30", status: "delivered", payment: "momo", shipping: "ghn", items: [["pkm-pre-etb", null, 1]] },
  { customer: "Huỳnh Tấn Phát", at: "2026-11-23 11:20", status: "returned", payment: "cod", shipping: "ghtk", items: [["pkm-sv08-booster-pack", null, 10]], reason: BOM_HANG },
  { customer: "Mai Anh Thư", at: "2026-11-24 14:10", status: "delivered", payment: "vietqr", shipping: "viettel-post", items: [["acc-binder-9-pocket", null, 1], ["acc-penny-sleeve-100", null, 2]] },
  { customer: "Cao Thùy Dung", at: "2026-11-25 20:20", status: "delivered", payment: "cod", shipping: "ghn", items: [["op-op01-016", "NM", 2], ["op-op01-001", "NM", 1]] },
  { customer: { fullName: "Trương Gia Khiêm", phone: "0900472915", email: "giakhiem.truong@example.com" }, at: "2026-11-26 09:05", status: "cancelled", payment: "vietqr", shipping: "ghn", items: [["pkm-evs-212", "NM", 1]], reason: "Quá 24 giờ chưa nhận được chuyển khoản, đơn tự hủy.", awaitingTransfer: true },
  { customer: "Tạ Đình Nam", at: "2026-11-27 16:40", status: "delivered", payment: "momo", shipping: "ghtk", items: [["mtg-mh2-138", "LP", 1], ["mtg-ltr-103", "NM", 1]] },
  { customer: "Châu Gia Bảo", at: "2026-11-28 12:00", status: "returned", payment: "vnpay", shipping: "ghn", items: [["pkm-bs-002", "LP", 1]], reason: "Khách báo thẻ có vết xước nặng hơn mức LP, shop nhận lại và hoàn tiền.", returnAfterDelivery: true },
  { customer: "Hồ Ngọc Hân", at: "2026-11-29 10:30", status: "delivered", payment: "zalopay", shipping: "ghn", items: [["pkm-pre-156", "NM", 1]] },
  { customer: "Huỳnh Tấn Phát", at: "2026-11-30 17:45", status: "returned", payment: "cod", shipping: "ghtk", items: [["op-op05-booster-pack-jp", null, 10]], reason: BOM_HANG },
  { customer: "Kiều Minh Tâm", at: "2026-12-01 21:15", status: "delivered", payment: "cod", shipping: "viettel-post", items: [["ygo-ra01-008-sr", "NM", 3], ["acc-sleeve-small-60", null, 1]] },
  { customer: "Hoàng Đức Thịnh", at: "2026-12-02 09:20", status: "delivered", payment: "vietqr", shipping: "ghn", items: [["op-op09-booster-box-jp", null, 2]] },
  { customer: "Lương Quỳnh Như", at: "2026-12-03 18:05", status: "cancelled", payment: "cod", shipping: "ghtk", items: [["pkm-sv08-057", "NM", 1]], reason: "Khách yêu cầu hủy: đặt nhầm phiên bản." },
  { customer: "Trịnh Quang Vinh", at: "2026-12-03 23:10", status: "delivered", payment: "vnpay", shipping: "ghn", items: [["ygo-lob-070-cgc85", null, 1]] },
  { customer: "Đinh Công Danh", at: "2026-12-05 11:25", status: "shipping", payment: "cod", shipping: "ghtk", items: [["mtg-dmu-168", "NM", 8], ["mtg-mh2-267", "NM", 4]] },
  { customer: { fullName: "Lê Ngọc Hạnh", phone: "0900625038", email: "ngochanh.le@example.com" }, at: "2026-12-06 15:50", status: "shipping", payment: "momo", shipping: "ghn", items: [["pkm-twm-214", "LP", 1]] },
  { customer: "Quách Vĩnh Khang", at: "2026-12-07 08:30", status: "shipping", payment: "vietqr", shipping: "viettel-post", items: [["pkm-mew-etb", null, 1], ["acc-deck-box-100", null, 1]] },
  { customer: "Nguyễn Thanh Tùng", at: "2026-12-07 20:00", status: "shipping", payment: "cod", shipping: "ghn", items: [["op-op06-022", "NM", 1], ["op-op01-004", "NM", 4], ["op-op01-015", "NM", 4]] },
  { customer: "Ngô Bảo Ngọc", at: "2026-12-08 09:15", status: "shipping", payment: "zalopay", shipping: "ghn", items: [["pkm-sv08-239", "NM", 1]] },
  { customer: "Trần Bảo Châu", at: "2026-12-08 19:40", status: "packing", payment: "vnpay", shipping: "ghn", items: [["pkm-pre-155", "NM", 1]], note: "Gói kỹ giúp mình, quà tặng." },
  { customer: "Lê Hoàng Long", at: "2026-12-09 08:10", status: "packing", payment: "cod", shipping: "ghtk", items: [["mtg-sta-042", "NM", 2], ["acc-playmat-60x35", null, 1]] },
  { customer: "Hoàng Đức Thịnh", at: "2026-12-09 09:00", status: "packing", payment: "vietqr", shipping: "ghn", items: [["pkm-stt-booster-box", null, 2]], note: "Hàng pre-order, giao khi phát hành." },
  { customer: "Đoàn Thu Trang", at: "2026-12-09 11:30", status: "packing", payment: "momo", shipping: "viettel-post", items: [["pkm-stt-etb", null, 1]] },
  { customer: "Hà Duy Khánh", at: "2026-12-09 15:20", status: "pending", payment: "cod", shipping: "ghn", items: [["pkm-paf-131", "NM", 2], ["pkm-mew-150", "NM", 1]] },
  { customer: { fullName: "Vương Tuấn Anh", phone: "0900790461", email: null }, at: "2026-12-09 18:45", status: "pending", payment: "vietqr", shipping: "ghtk", items: [["op-op09-118", "NM", 1]], awaitingTransfer: true },
  { customer: "Lục Gia Hân", at: "2026-12-09 21:10", status: "pending", payment: "momo", shipping: "ghn", items: [["pkm-sv08-238-psa10", null, 1]] },
  { customer: "Thái Hữu Lộc", at: "2026-12-10 07:55", status: "pending", payment: "cod", shipping: "viettel-post", items: [["ygo-qccu-005-jp", "NM", 1], ["acc-toploader-55pt", null, 1]] },
  { customer: "Mạc Tiến Đạt", at: "2026-12-10 08:30", status: "pending", payment: "zalopay", shipping: "ghn", items: [["mtg-mh3-038", "NM", 1]] },
];

const ADDRESSES: Array<[province: string, address: string]> = [
  ["TP. Hồ Chí Minh", "45 Lê Lợi, phường Bến Thành"],
  ["Hà Nội", "12 ngõ 56 Trần Duy Hưng, phường Trung Hòa"],
  ["Đà Nẵng", "88 Nguyễn Văn Linh, phường Hải Châu"],
  ["TP. Hồ Chí Minh", "218/7 Nguyễn Thị Minh Khai, phường Bàn Cờ"],
  ["Cần Thơ", "31 Trần Hưng Đạo, phường Ninh Kiều"],
  ["Hải Phòng", "7 Lạch Tray, phường Lê Chân"],
  ["Khánh Hòa", "24 Trần Phú, phường Nha Trang"],
  ["Hà Nội", "3 Hàng Bài, phường Hoàn Kiếm"],
  ["Đồng Nai", "19 Phạm Văn Thuận, phường Tam Hiệp"],
  ["Lâm Đồng", "5 Phan Đình Phùng, phường Xuân Hương"],
  ["Huế", "61 Lê Lợi, phường Thuận Hóa"],
  ["TP. Hồ Chí Minh", "602 Cách Mạng Tháng Tám, phường Nhiêu Lộc"],
];

const HOUR = 3_600_000;

/** "2026-11-12 20:15" (giờ Việt Nam) -> Date */
const vnTime = (value: string) => new Date(`${value.replace(" ", "T")}:00+07:00`);

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

/** Mã vận đơn mẫu theo định dạng tự đặt của từng hãng. */
function trackingNumber(code: string, shipping: ShippingMethodId): string {
  const digits = String(hash(code)).padStart(10, "0");
  if (shipping === "ghn") return `GHN${digits.slice(0, 8)}`;
  if (shipping === "ghtk") return `S${digits.slice(0, 9)}`;
  return `VTP${digits}`;
}

function orderItem([cardId, condition, quantity]: ItemRef): OrderItem {
  const card = SAMPLE_CARDS.find((item) => item.id === cardId);
  const listing = card?.listings.find((item) => item.condition === condition);
  if (!card || !listing) throw new Error(`Đơn mẫu: không có ${cardId} (${condition ?? "không tình trạng"})`);
  return {
    listingId: listing.id,
    cardId,
    name: card.name,
    spec: cardSpecLine(card),
    condition,
    gradeLabel: card.grade ? `${card.grade.company} ${card.grade.score}` : null,
    priceVnd: listing.priceVnd,
    quantity,
  };
}

function recipientOf(customer: OrderPlan["customer"], index: number): { userId: string | null; recipient: OrderRecipient } {
  const [province, address] = ADDRESSES[index % ADDRESSES.length];
  if (typeof customer !== "string") return { userId: null, recipient: { ...customer, province, address } };

  const user = SAMPLE_USERS.find((item) => item.fullName === customer);
  if (!user) throw new Error(`Đơn mẫu: không có người dùng ${customer}`);
  return {
    userId: user.id,
    recipient: {
      fullName: user.fullName,
      phone: user.phone ?? `0900${String(hash(user.id) % 1_000_000).padStart(6, "0")}`,
      email: user.email,
      province,
      address,
    },
  };
}

function eventsOf(plan: OrderPlan, createdAt: Date, carrierNote: string): OrderEvent[] {
  const at = (hours: number) => new Date(createdAt.getTime() + hours * HOUR);
  const placed: OrderEvent = { status: "pending", at: createdAt, note: null };
  const confirmed: OrderEvent = { status: "packing", at: at(3), note: "Shop đã xác nhận đơn." };
  const shipped: OrderEvent = { status: "shipping", at: at(26), note: carrierNote };
  const delivered: OrderEvent = { status: "delivered", at: at(74), note: null };

  switch (plan.status) {
    case "pending":
      return [placed];
    case "packing":
      return [placed, confirmed];
    case "shipping":
      return [placed, confirmed, shipped];
    case "delivered":
      return [placed, confirmed, shipped, delivered];
    case "cancelled":
      return [placed, { status: "cancelled", at: at(plan.awaitingTransfer ? 24 : 2), note: plan.reason ?? null }];
    case "returned":
      return plan.returnAfterDelivery
        ? [placed, confirmed, shipped, delivered, { status: "returned", at: at(170), note: plan.reason ?? null }]
        : [placed, confirmed, shipped, { status: "returned", at: at(98), note: plan.reason ?? null }];
  }
}

function paymentStatusOf(plan: OrderPlan): PaymentStatus {
  if (plan.payment === "cod") return plan.status === "delivered" ? "paid" : "unpaid";
  if (plan.awaitingTransfer) return "unpaid";
  return plan.status === "cancelled" || plan.status === "returned" ? "refunded" : "paid";
}

function buildOrder(plan: OrderPlan, index: number): Order {
  const createdAt = vnTime(plan.at);
  const datePart = plan.at.slice(2, 10).replaceAll("-", "");
  const code = `CV${datePart}-${String(index + 1).padStart(3, "0")}`;
  const { userId, recipient } = recipientOf(plan.customer, index);

  const items = plan.items.map(orderItem);
  const subtotalVnd = items.reduce((sum, item) => sum + item.priceVnd * item.quantity, 0);
  const shippingFeeVnd = SHIPPING_METHODS.find((method) => method.id === plan.shipping)?.feeVnd ?? 0;
  const insuranceVnd =
    subtotalVnd >= SITE.insuranceThresholdVnd ? Math.round((subtotalVnd * SHIPPING_INSURANCE_RATE) / 1000) * 1000 : 0;

  const shipped = ["shipping", "delivered", "returned"].includes(plan.status);
  const tracking = shipped ? trackingNumber(code, plan.shipping) : null;
  const carrierNote = `Đã giao cho ${SHIPPING_METHOD_LABELS[plan.shipping]}, mã vận đơn ${tracking}.`;

  return {
    code,
    userId,
    recipient,
    customerNote: plan.note ?? null,
    items,
    subtotalVnd,
    shippingMethod: plan.shipping,
    shippingFeeVnd,
    insuranceVnd,
    totalVnd: subtotalVnd + shippingFeeVnd + insuranceVnd,
    paymentMethod: plan.payment,
    paymentStatus: paymentStatusOf(plan),
    status: plan.status,
    trackingNumber: tracking,
    events: eventsOf(plan, createdAt, carrierNote),
    createdAt,
  };
}

export const SAMPLE_ORDERS: Order[] = PLANS.map(buildOrder);
