import type { NextRequest } from "next/server";

import { orderController } from "@/controllers/order.controller";

// POST /api/orders  body: PlaceOrderInput (hooks/use-orders.ts), mỗi dòng kèm priceVnd khách thấy trong giỏ
// -> 201 { data: { code } } | { error } (400 dữ liệu sai / 409 hết hàng, giá đổi, ngừng bán / 500)
export function POST(request: NextRequest) {
  return orderController.place(request);
}
