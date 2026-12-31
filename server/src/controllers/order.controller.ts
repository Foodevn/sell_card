import type { Request, Response } from "express";

import {
  normalizeOrderCode,
  parseCartCheck,
  parseListOrdersQuery,
  parseOrderCode,
  parseOrderLookup,
  parsePaymentChange,
  parsePlaceOrder,
  parseStatusChange,
} from "@shared/models/dto/order.dto";
import { isStaffRole } from "@shared/models/session.model";

import { clientKey } from "../lib/client-key";
import { handle, queryOf, sendError } from "../lib/respond";
import { currentUser } from "../middleware/session";
import { orderService, type OrderActionResult } from "../services/order.service";

type Failure = Extract<OrderActionResult<unknown>, { ok: false }>;

const FAILURE_STATUS: Record<Failure["reason"], number> = { invalid: 400, "not-found": 404, conflict: 409, "too-many": 429 };

function sendFailure(request: Request, response: Response, result: Failure) {
  // currentPrices: giá mới khi đặt đơn mà giá đã đổi, trình duyệt dùng để cập nhật giỏ hàng.
  sendError(request, response, FAILURE_STATUS[result.reason], result.error, result.currentPrices && { currentPrices: result.currentPrices });
}

export const orderController = {
  // ---- Khách

  // Tra cứu dùng POST để số điện thoại không nằm trên URL (lịch sử trình duyệt, log).
  // Giới hạn số lần thử theo IP để không dò được đơn của người khác.
  lookup: handle(
    "tra cứu đơn",
    async (request, response) => {
      const input = parseOrderLookup(request.body);
      if (!input.ok) return sendError(request, response, 400, input.error);
      if (!(await orderService.allowLookup(clientKey(request)))) return sendError(request, response, 429, (t) => t.order.lookupLimited);
      const order = await orderService.lookupOrder(input.data);
      // Không nói rõ sai mã hay sai số điện thoại.
      if (!order) return sendError(request, response, 404, (t) => t.order.lookupNotFound);
      response.json({ data: order });
    },
    (t) => t.order.lookupFailed,
  ),

  /** Body { listingIds }: giá và tình trạng hiện tại của các món trong giỏ. */
  checkCart: handle(
    "kiểm tra giỏ hàng",
    async (request, response) => {
      const input = parseCartCheck(request.body);
      if (!input.ok) return sendError(request, response, 400, input.error);
      response.json({ data: await orderService.checkCart(input.data) });
    },
    (t) => t.order.cartCheckFailed,
  ),

  /** Khách vãng lai hoặc đã đăng nhập (đơn gắn với tài khoản). */
  place: handle(
    "đặt đơn",
    async (request, response) => {
      const input = parsePlaceOrder(request.body);
      if (!input.ok) return sendError(request, response, 400, input.error);

      // Đã đăng nhập mà form không gửi email thì lấy email tài khoản cho đơn.
      const user = currentUser(request);
      const recipient = { ...input.data.recipient, email: input.data.recipient.email ?? user?.email ?? null };
      // Nhân viên đặt hộ nhiều khách từ cùng một mạng: không giới hạn theo IP.
      const client = user && isStaffRole(user.role) ? null : clientKey(request);

      const result = await orderService.placeOrder({ ...input.data, recipient }, { userId: user?.id ?? null, client });
      if (!result.ok) return sendFailure(request, response, result);
      response.status(201).json({ data: { code: result.data.code } });
    },
    (t) => t.order.placeFailed,
  ),

  confirmation: handle("xác nhận đơn", async (request, response) => {
    const code = normalizeOrderCode(String(request.params.code));
    const order = await orderService.getOrderConfirmation(code);
    if (!order) return sendError(request, response, 404, (t) => t.order.notFound(code));
    response.json({ data: order });
  }),

  /** Đơn của chính người đang đăng nhập (sau requireSignIn). */
  mine: handle("đơn của tôi", async (request, response) => {
    response.json({ data: await orderService.listOrdersByUser(currentUser(request)!.id) });
  }),

  // ---- Quản trị (sau requireStaff)

  /** Bộ lọc trên URL sai: 400 nhưng vẫn kèm thống kê để trang hiện được các tab. */
  list: handle("danh sách đơn", async (request, response) => {
    const query = parseListOrdersQuery(queryOf(request));
    const stats = await orderService.getStats();
    if (!query.ok) return sendError(request, response, 400, query.error, { stats });
    response.json({ data: await orderService.listOrders(query.data), stats });
  }),

  detail: handle("chi tiết đơn", async (request, response) => {
    const code = normalizeOrderCode(String(request.params.code));
    const order = await orderService.getOrder(code);
    if (!order) return sendError(request, response, 404, (t) => t.order.notFound(code));
    response.json({ data: order });
  }),

  /** Body { status, trackingNumber?, reason? } */
  changeStatus: handle(
    "đổi trạng thái đơn",
    async (request, response) => {
      const code = parseOrderCode(String(request.params.code));
      if (!code.ok) return sendError(request, response, 400, code.error);
      const change = parseStatusChange(request.body);
      if (!change.ok) return sendError(request, response, 400, change.error);
      const result = await orderService.changeStatus(code.data, change.data);
      if (!result.ok) return sendFailure(request, response, result);
      response.json({ data: { code: code.data, status: change.data.status } });
    },
    (t) => t.order.updateFailed,
  ),

  /** Body { status: "paid" | "refunded" } */
  setPayment: handle(
    "đổi thanh toán",
    async (request, response) => {
      const code = parseOrderCode(String(request.params.code));
      if (!code.ok) return sendError(request, response, 400, code.error);
      const change = parsePaymentChange(request.body);
      if (!change.ok) return sendError(request, response, 400, change.error);
      const result = await orderService.setPaymentStatus(code.data, change.data.status);
      if (!result.ok) return sendFailure(request, response, result);
      response.json({ data: { code: code.data, paymentStatus: change.data.status } });
    },
    (t) => t.order.paymentFailed,
  ),
};
