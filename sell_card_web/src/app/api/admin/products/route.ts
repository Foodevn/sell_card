import type { NextRequest } from "next/server";

import { productController } from "@/controllers/product.controller";

// Thêm sản phẩm (nhân viên) -> 201 { data: { id } }
export function POST(request: NextRequest) {
  return productController.create(request);
}
