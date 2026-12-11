import type { NextRequest } from "next/server";

import { cardController } from "@/controllers/card.controller";

// GET /api/cards?q=&game=&page=&limit= -> { data: CardSummaryDto[], meta: { total, page, pageCount, limit } }
export function GET(request: NextRequest) {
  return cardController.list(request);
}
