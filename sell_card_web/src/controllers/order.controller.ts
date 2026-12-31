import "server-only";

import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { CACHE_TAGS } from "@/constants/cache";
import type { ErrorText } from "@/i18n/types";
import { assertStaff, getCurrentProfile, isStaffRole } from "@/lib/auth/session";
import { clientKey } from "@/lib/client-key";
import { errorResponse } from "@/lib/error-response";
import { parseCartCheck, parseOrderCode, parseOrderLookup, parsePaymentChange, parsePlaceOrder, parseStatusChange } from "@/models/dto/order.dto";
import { orderService, type OrderActionResult } from "@/services/order.service";

// Controller đơn hàng: nhận request HTTP, kiểm tra input và quyền, gọi service, trả response.
// Không chứa nghiệp vụ và không truy cập database trực tiếp. Được gọi từ src/app/api/orders/** và src/app/api/admin/orders/**.

const FAILURE_STATUS: Record<Extract<OrderActionResult<unknown>, { ok: false }>["reason"], number> = {
  invalid: 400,
  "not-found": 404,
  conflict: 409,
  "too-many": 429,
};

function failure(result: Extract<OrderActionResult<unknown>, { ok: false }>) {
  // currentPrices: giá mới khi đặt đơn mà giá đã đổi, trình duyệt dùng để cập nhật giỏ hàng.
  const extra = result.currentPrices && { currentPrices: result.currentPrices };
  return errorResponse(result.error, FAILURE_STATUS[result.reason], extra);
}

/** Lỗi hệ thống (mất kết nối Supabase, thiếu cấu hình...): ghi log ở server, trả câu chung cho người dùng. */
function serverError(context: string, error: unknown, message: ErrorText) {
  console.error(`[orders] ${context}:`, error);
  return errorResponse(message, 500);
}

async function readJson(request: NextRequest): Promise<unknown> {
  return request.json().catch(() => null);
}

export const orderController = {
  // Tra cứu dùng POST để số điện thoại không nằm trên URL (lịch sử trình duyệt, log).
  // Giới hạn số lần thử theo IP để không dò được đơn của người khác.
  async lookup(request: NextRequest) {
    const input = parseOrderLookup(await readJson(request));
    if (!input.ok) {
      return errorResponse(input.error, 400);
    }

    try {
      if (!(await orderService.allowLookup(clientKey(request.headers)))) {
        return errorResponse((t) => t.order.lookupLimited, 429);
      }
      const order = await orderService.lookupOrder(input.data);
      if (!order) {
        // Không nói rõ sai mã hay sai số điện thoại.
        return errorResponse((t) => t.order.lookupNotFound, 404);
      }
      return NextResponse.json({ data: order });
    } catch (error) {
      return serverError("tra cứu đơn", error, (t) => t.order.lookupFailed);
    }
  },

  /** POST /api/cart/check  body { listingIds }: giá và tình trạng hiện tại của các món trong giỏ. */
  async checkCart(request: NextRequest) {
    const input = parseCartCheck(await readJson(request));
    if (!input.ok) return errorResponse(input.error, 400);
    try {
      return NextResponse.json({ data: await orderService.checkCart(input.data) });
    } catch (error) {
      return serverError("kiểm tra giỏ hàng", error, (t) => t.order.cartCheckFailed);
    }
  },

  /** POST /api/orders: khách vãng lai hoặc đã đăng nhập (đơn gắn với tài khoản). */
  async place(request: NextRequest) {
    const input = parsePlaceOrder(await readJson(request));
    if (!input.ok) {
      return errorResponse(input.error, 400);
    }

    try {
      // Không bắt buộc đăng nhập. Đã đăng nhập mà form không gửi email thì lấy email tài khoản cho đơn.
      // Tài khoản bị khóa: getCurrentProfile trả null, đơn tính như khách vãng lai.
      const user = await getCurrentProfile();
      const recipient = { ...input.data.recipient, email: input.data.recipient.email ?? user?.email ?? null };

      // Nhân viên đặt hộ nhiều khách từ cùng một mạng: không giới hạn theo IP.
      const client = user && isStaffRole(user.role) ? null : clientKey(request.headers);
      const result = await orderService.placeOrder({ ...input.data, recipient }, { userId: user?.id ?? null, client });
      if (!result.ok) return failure(result);

      // Đơn mới giữ hàng (reserved): số bán được trên danh mục đã đổi.
      revalidateTag(CACHE_TAGS.catalog, "max");
      return NextResponse.json({ data: { code: result.data.code } }, { status: 201 });
    } catch (error) {
      return serverError("đặt đơn", error, (t) => t.order.placeFailed);
    }
  },

  /** PATCH /api/admin/orders/:code  body { status, trackingNumber?, reason? } (nhân viên / quản trị). */
  async changeStatus(request: NextRequest, rawCode: string) {
    try {
      const auth = await assertStaff();
      if (!auth.ok) return auth.response;

      const code = parseOrderCode(rawCode);
      if (!code.ok) return errorResponse(code.error, 400);
      const change = parseStatusChange(await readJson(request));
      if (!change.ok) return errorResponse(change.error, 400);

      const result = await orderService.changeStatus(code.data, change.data);
      if (!result.ok) return failure(result);

      if (result.data.stockChanged) revalidateTag(CACHE_TAGS.catalog, "max");
      return NextResponse.json({ data: { code: code.data, status: change.data.status } });
    } catch (error) {
      return serverError("đổi trạng thái đơn", error, (t) => t.order.updateFailed);
    }
  },

  /** PATCH /api/admin/orders/:code/payment  body { status: "paid" | "refunded" } (nhân viên / quản trị). */
  async setPayment(request: NextRequest, rawCode: string) {
    try {
      const auth = await assertStaff();
      if (!auth.ok) return auth.response;

      const code = parseOrderCode(rawCode);
      if (!code.ok) return errorResponse(code.error, 400);
      const change = parsePaymentChange(await readJson(request));
      if (!change.ok) return errorResponse(change.error, 400);

      const result = await orderService.setPaymentStatus(code.data, change.data.status);
      if (!result.ok) return failure(result);

      // Thanh toán không đổi tồn kho: không cần làm mới cache danh mục.
      return NextResponse.json({ data: { code: code.data, paymentStatus: change.data.status } });
    } catch (error) {
      return serverError("đổi thanh toán", error, (t) => t.order.paymentFailed);
    }
  },
};
