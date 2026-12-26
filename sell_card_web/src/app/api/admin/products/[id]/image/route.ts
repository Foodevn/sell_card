import type { NextRequest } from "next/server";

import { productController } from "@/controllers/product.controller";

// POST multipart "file": thay ảnh. DELETE: xóa ảnh.

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.uploadImage(request, (await params).id);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return productController.removeImage((await params).id);
}
