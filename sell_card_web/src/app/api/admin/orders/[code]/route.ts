import type { NextRequest } from "next/server";

import { orderController } from "@/controllers/order.controller";

// PATCH /api/admin/orders/:code  body { status, trackingNumber?, reason? } (nhân viên hoặc quản trị)
// -> { data: { code, status } } | { error } (400 / 401 / 403 / 404 / 409 bước chuyển không hợp lệ / 500)
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return orderController.changeStatus(request, code);
}
