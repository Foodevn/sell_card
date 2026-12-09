import type { NextRequest } from "next/server";

import { cardController } from "@/controllers/card.controller";

// GET /api/cards?q=&game=&limit=
export function GET(request: NextRequest) {
  return cardController.list(request);
}
