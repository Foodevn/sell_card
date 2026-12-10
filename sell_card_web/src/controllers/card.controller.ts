import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { parseListCardsQuery } from "@/models/dto/card.dto";
import { cardService } from "@/services/card.service";

// Controller: nhận request HTTP, kiểm tra input, gọi service, trả response.
// Không chứa nghiệp vụ và không truy cập database trực tiếp.
// Được gọi từ Route Handler trong src/app/api/**/route.ts.
export const cardController = {
  async list(request: NextRequest) {
    const query = parseListCardsQuery(request.nextUrl.searchParams);
    if (!query.ok) {
      return NextResponse.json({ error: query.error }, { status: 400 });
    }

    const { items, ...meta } = await cardService.listCards(query.data);
    return NextResponse.json({ data: items, meta });
  },

  async detail(id: string) {
    const card = await cardService.getCard(id);
    if (!card) {
      return NextResponse.json({ error: "Không tìm thấy thẻ" }, { status: 404 });
    }

    return NextResponse.json({ data: card });
  },
};
