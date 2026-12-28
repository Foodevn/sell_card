import type { NextRequest } from "next/server";

import { productController } from "@/controllers/product.controller";

// PATCH { name, releaseDate }: sửa tên, ngày phát hành của set (áp dụng cho mọi sản phẩm trong set).
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.updateSet(request, (await params).id);
}
