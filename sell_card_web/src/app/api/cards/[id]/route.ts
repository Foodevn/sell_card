import type { NextRequest } from "next/server";

import { cardController } from "@/controllers/card.controller";

// GET /api/cards/:id
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/cards/[id]">) {
  const { id } = await ctx.params;
  return cardController.detail(id);
}
