import type { NextRequest } from "next/server";

import { orderController } from "@/controllers/order.controller";

// POST /api/cart/check  body: { listingIds: string[] } -> { data: CartLineStatusDto[] }
export function POST(request: NextRequest) {
  return orderController.checkCart(request);
}
