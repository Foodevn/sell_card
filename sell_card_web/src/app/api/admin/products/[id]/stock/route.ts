import type { NextRequest } from "next/server";

import { productController } from "@/controllers/product.controller";

// POST { listingId, type, quantity, unitCostVnd, note }: nhập hàng, điều chỉnh kho.

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.adjustStock(request, (await params).id);
}
