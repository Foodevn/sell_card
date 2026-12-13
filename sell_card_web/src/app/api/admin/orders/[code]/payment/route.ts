import type { NextRequest } from "next/server";

import { orderController } from "@/controllers/order.controller";

// PATCH /api/admin/orders/:code/payment  body { status: "paid" | "refunded" } (nhân viên hoặc quản trị)
// -> { data: { code, paymentStatus } } | { error } (400 / 401 / 403 / 404 / 409 không đổi được / 500)
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return orderController.setPayment(request, code);
}
