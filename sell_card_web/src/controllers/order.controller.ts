import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { parseOrderLookup } from "@/models/dto/order.dto";
import { orderService } from "@/services/order.service";

// Controller đơn hàng. Tra cứu dùng POST để số điện thoại không nằm trên URL (lịch sử trình duyệt, log).
// Khi chạy thật: giới hạn số lần thử theo IP để không dò được đơn của người khác.
export const orderController = {
  async lookup(request: NextRequest) {
    const body: unknown = await request.json().catch(() => null);
    const input = parseOrderLookup(body);
    if (!input.ok) {
      return NextResponse.json({ error: input.error }, { status: 400 });
    }

    const order = await orderService.lookupOrder(input.data);
    if (!order) {
      // Không nói rõ sai mã hay sai số điện thoại.
      return NextResponse.json({ error: "Không tìm thấy đơn khớp mã đơn và số điện thoại này." }, { status: 404 });
    }

    return NextResponse.json({ data: order });
  },
};
