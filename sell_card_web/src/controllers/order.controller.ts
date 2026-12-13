import "server-only";

import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { CACHE_TAGS } from "@/constants/cache";
import { assertStaff, getSessionUser } from "@/lib/auth/session";
import { parseOrderCode, parseOrderLookup, parsePaymentChange, parsePlaceOrder, parseStatusChange } from "@/models/dto/order.dto";
import { orderService, type OrderActionResult } from "@/services/order.service";

// Controller đơn hàng: nhận request HTTP, kiểm tra input và quyền, gọi service, trả response.
// Không chứa nghiệp vụ và không truy cập database trực tiếp. Được gọi từ src/app/api/orders/** và src/app/api/admin/orders/**.

const FAILURE_STATUS: Record<Extract<OrderActionResult<unknown>, { ok: false }>["reason"], number> = {
  invalid: 400,
  "not-found": 404,
  conflict: 409,
};

function failure(result: Extract<OrderActionResult<unknown>, { ok: false }>) {
  // currentPrices: giá mới khi đặt đơn mà giá đã đổi, trình duyệt dùng để cập nhật giỏ hàng.
  const body = result.currentPrices ? { error: result.error, currentPrices: result.currentPrices } : { error: result.error };
  return NextResponse.json(body, { status: FAILURE_STATUS[result.reason] });
}

/** Lỗi hệ thống (mất kết nối Supabase, thiếu cấu hình...): ghi log ở server, trả câu chung cho người dùng. */
function serverError(context: string, error: unknown, message: string) {
  console.error(`[orders] ${context}:`, error);
  return NextResponse.json({ error: message }, { status: 500 });
}

async function readJson(request: NextRequest): Promise<unknown> {
  return request.json().catch(() => null);
}

export const orderController = {
  // Tra cứu dùng POST để số điện thoại không nằm trên URL (lịch sử trình duyệt, log).
  // Khi chạy thật: giới hạn số lần thử theo IP để không dò được đơn của người khác.
  async lookup(request: NextRequest) {
    const input = parseOrderLookup(await readJson(request));
    if (!input.ok) {
      return NextResponse.json({ error: input.error }, { status: 400 });
    }

    try {
      const order = await orderService.lookupOrder(input.data);
      if (!order) {
        // Không nói rõ sai mã hay sai số điện thoại.
        return NextResponse.json({ error: "Không tìm thấy đơn khớp mã đơn và số điện thoại này." }, { status: 404 });
      }
      return NextResponse.json({ data: order });
    } catch (error) {
      return serverError("tra cứu đơn", error, "Chưa tra cứu được đơn do lỗi máy chủ. Thử lại sau ít phút.");
    }
  },

  /** POST /api/orders: khách vãng lai hoặc đã đăng nhập (đơn gắn với tài khoản). */
  async place(request: NextRequest) {
    const input = parsePlaceOrder(await readJson(request));
    if (!input.ok) {
      return NextResponse.json({ error: input.error }, { status: 400 });
    }

    try {
      // Không bắt buộc đăng nhập. Đã đăng nhập mà form không gửi email thì lấy email tài khoản cho đơn.
      const user = await getSessionUser();
      const recipient = { ...input.data.recipient, email: input.data.recipient.email ?? user?.email ?? null };

      const result = await orderService.placeOrder({ ...input.data, recipient }, user?.id ?? null);
      if (!result.ok) return failure(result);

      // Đơn mới giữ hàng (reserved): số bán được trên danh mục đã đổi.
      revalidateTag(CACHE_TAGS.catalog, "max");
      return NextResponse.json({ data: { code: result.data.code } }, { status: 201 });
    } catch (error) {
      return serverError(
        "đặt đơn",
        error,
        "Chưa đặt được đơn do lỗi máy chủ. Thông tin bạn nhập vẫn được giữ trên form, thử lại sau ít phút.",
      );
    }
  },

  /** PATCH /api/admin/orders/:code  body { status, trackingNumber?, reason? } (nhân viên / quản trị). */
  async changeStatus(request: NextRequest, rawCode: string) {
    try {
      const auth = await assertStaff();
      if (!auth.ok) return auth.response;

      const code = parseOrderCode(rawCode);
      if (!code.ok) return NextResponse.json({ error: code.error }, { status: 400 });
      const change = parseStatusChange(await readJson(request));
      if (!change.ok) return NextResponse.json({ error: change.error }, { status: 400 });

      const result = await orderService.changeStatus(code.data, change.data);
      if (!result.ok) return failure(result);

      if (result.data.stockChanged) revalidateTag(CACHE_TAGS.catalog, "max");
      return NextResponse.json({ data: { code: code.data, status: change.data.status } });
    } catch (error) {
      return serverError("đổi trạng thái đơn", error, "Chưa cập nhật được đơn do lỗi máy chủ. Thử lại sau ít phút.");
    }
  },

  /** PATCH /api/admin/orders/:code/payment  body { status: "paid" | "refunded" } (nhân viên / quản trị). */
  async setPayment(request: NextRequest, rawCode: string) {
    try {
      const auth = await assertStaff();
      if (!auth.ok) return auth.response;

      const code = parseOrderCode(rawCode);
      if (!code.ok) return NextResponse.json({ error: code.error }, { status: 400 });
      const change = parsePaymentChange(await readJson(request));
      if (!change.ok) return NextResponse.json({ error: change.error }, { status: 400 });

      const result = await orderService.setPaymentStatus(code.data, change.data.status);
      if (!result.ok) return failure(result);

      // Thanh toán không đổi tồn kho: không cần làm mới cache danh mục.
      return NextResponse.json({ data: { code: code.data, paymentStatus: change.data.status } });
    } catch (error) {
      return serverError("đổi thanh toán", error, "Chưa lưu được thanh toán do lỗi máy chủ. Thử lại sau ít phút.");
    }
  },
};
