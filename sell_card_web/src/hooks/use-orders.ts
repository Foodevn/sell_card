import type { PaymentMethodId, ShippingMethodId } from "@/constants/checkout";

// Đặt hàng từ trang thanh toán.
//
// CHƯA nối database: placeOrder trả lỗi "chưa kết nối", không giả vờ đã đặt.
// Khi có Supabase: gọi POST /api/orders (Route Handler -> controller -> service). Service tính lại giá từ
// listing (không tin giá gửi từ trình duyệt), trừ tồn kho bằng hàm Postgres trong cùng giao dịch
// (docs/spec.md, "Chống bán vượt tồn kho"), rồi trả mã đơn. Form chuyển tới ROUTES.checkoutSuccess(code).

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

const orderActions: OrderActions = {
  placeOrder: async () => ({
    ok: false,
    error: "Chưa gửi được đơn: phần đặt hàng chưa nối với server. Thông tin bạn nhập vẫn được giữ trên form.",
  }),
};

export function useOrders(): OrderActions {
  return orderActions;
}
