import { useCallback, useMemo } from "react";

import type { PaymentMethodId, ShippingMethodId } from "@/constants/checkout";
import { API_ROUTES } from "@/constants/routes";

import { useCart } from "./use-cart";

// Đặt hàng từ trang thanh toán: POST /api/orders (Route Handler -> controller -> service -> hàm Postgres place_order).
// Server tính lại giá từ listing (không tin giá gửi từ trình duyệt), giữ hàng trong cùng giao dịch, rồi trả mã đơn.
// Mỗi dòng gửi kèm giá khách đang thấy trong giỏ: giá đã đổi thì server báo lỗi để khách xem lại,
// không lặng lẽ tính giá khác với số tiền đang hiện trên form; server trả kèm giá mới và giỏ hàng tự cập nhật.
// Thành công thì form chuyển tới ROUTES.checkoutSuccess(code).

export interface PlaceOrderInput {
  recipient: { fullName: string; phone: string; province: string; address: string };
  note: string | null;
  lines: Array<{ listingId: string; quantity: number }>;
  shippingMethod: ShippingMethodId;
  insured: boolean;
  paymentMethod: PaymentMethodId;
}

export type PlaceOrderResult = { ok: true; code: string } | { ok: false; error: string };

interface OrderActions {
  placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult>;
}

export function useOrders(): OrderActions {
  const { lines: cartLines, updatePrices } = useCart();

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<PlaceOrderResult> => {
      const priceOf = new Map(cartLines.map((line) => [line.listingId, line.priceVnd]));
      try {
        const response = await fetch(API_ROUTES.orders, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...input,
            lines: input.lines.map((line) => ({ ...line, priceVnd: priceOf.get(line.listingId) ?? null })),
          }),
        });
        const body = (await response.json().catch(() => null)) as {
          data?: { code?: string };
          error?: string;
          currentPrices?: Record<string, number>;
        } | null;
        if (response.ok && body?.data?.code) return { ok: true, code: body.data.code };
        // Giá đã đổi: cập nhật giỏ để form hiện tổng tiền mới, khách kiểm tra rồi bấm đặt lại.
        if (body?.currentPrices) updatePrices(body.currentPrices);
        return {
          ok: false,
          error: body?.error ?? "Chưa đặt được đơn. Thông tin bạn nhập vẫn được giữ trên form, thử lại sau ít phút.",
        };
      } catch {
        return {
          ok: false,
          error: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại, thông tin bạn nhập vẫn được giữ trên form.",
        };
      }
    },
    [cartLines, updatePrices],
  );

  return useMemo(() => ({ placeOrder }), [placeOrder]);
}
