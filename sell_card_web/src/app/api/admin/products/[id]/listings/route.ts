import type { NextRequest } from "next/server";

import { productController } from "@/controllers/product.controller";

// PUT { condition, priceVnd, isActive }: thêm tình trạng, đổi giá, ẩn / mở bán.

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.saveListing(request, (await params).id);
}
