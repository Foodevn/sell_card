import type { NextRequest } from "next/server";

import { orderController } from "@/controllers/order.controller";

// POST /api/orders/lookup  body: { code: "CV261209-042", phone: "0900123456" } -> { data: OrderTrackingDto }
export function POST(request: NextRequest) {
  return orderController.lookup(request);
}
