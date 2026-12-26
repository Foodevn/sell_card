import type { NextRequest } from "next/server";

import { productController } from "@/controllers/product.controller";

// PUT: sửa thông tin sản phẩm. PATCH { isActive }: ẩn / mở bán.

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.updateInfo(request, (await params).id);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.setActive(request, (await params).id);
}
