import "server-only";

import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { MAX_IMAGE_BYTES } from "@/constants/admin-products";
import { CACHE_TAGS } from "@/constants/cache";
import { assertStaff } from "@/lib/auth/session";
import type { ParseResult } from "@/models/dto/card.dto";
import {
  parseCreateProduct,
  parseProductActive,
  parseProductInfo,
  parseSaveListing,
  parseStockChange,
  parseUpdateSet,
} from "@/models/dto/product.dto";
import { productService, type ProductActionResult } from "@/services/product.service";

// Controller sản phẩm (quản trị): kiểm tra quyền nhân viên và input, gọi service, làm mới cache danh mục.
// Được gọi từ src/app/api/admin/products/**.

const FAILURE_STATUS = { invalid: 400, "not-found": 404, conflict: 409, setup: 503 } as const;

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });

/** Khung chung của mọi thao tác ghi. `read` trả về input đã kiểm tra, `action` là việc cần làm. */
async function handleWrite<Input, Output>(
  what: string,
  read: () => Promise<ParseResult<Input>>,
  action: (input: Input) => Promise<ProductActionResult<Output>>,
  successStatus = 200,
): Promise<NextResponse> {
  try {
    const auth = await assertStaff();
    if (!auth.ok) return auth.response;

    const input = await read();
    if (!input.ok) return badRequest(input.error);

    const result = await action(input.data);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: FAILURE_STATUS[result.reason] });

    // expire 0: người xem kế tiếp phải thấy ngay giá mới / hàng vừa ẩn. Đơn hàng dùng "max" (order.controller.ts):
    // đổi tồn kho liên tục, cho xem bản cũ một lượt để trang luôn nhanh, và lúc đặt server vẫn kiểm tra lại.
    revalidateTag(CACHE_TAGS.catalog, { expire: 0 });
    return NextResponse.json({ data: result.data }, { status: successStatus });
  } catch (error) {
    console.error(`[products] ${what}:`, error);
    return NextResponse.json({ error: "Chưa lưu được do lỗi máy chủ. Thử lại sau ít phút." }, { status: 500 });
  }
}

const jsonBody =
  <T>(request: NextRequest, parse: (body: unknown) => ParseResult<T>) =>
  async () =>
    parse(await request.json().catch(() => null));

const IMAGE_TOO_LARGE = `Ảnh nặng tối đa ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`;

async function readImage(request: NextRequest): Promise<ParseResult<Uint8Array>> {
  // Chặn sớm theo Content-Length (cộng phần bao multipart) trước khi đọc cả body vào bộ nhớ.
  if (Number(request.headers.get("content-length")) > MAX_IMAGE_BYTES + 10_000) return { ok: false, error: IMAGE_TOO_LARGE };
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Chọn một ảnh để tải lên." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: IMAGE_TOO_LARGE };
  return { ok: true, data: new Uint8Array(await file.arrayBuffer()) };
}

export const productController = {
  create: (request: NextRequest) =>
    handleWrite("thêm sản phẩm", jsonBody(request, parseCreateProduct), productService.createProduct, 201),

  updateInfo: (request: NextRequest, id: string) =>
    handleWrite("sửa sản phẩm", jsonBody(request, parseProductInfo), (info) => productService.updateInfo(id, info)),

  updateSet: (request: NextRequest, id: string) =>
    handleWrite("sửa set", jsonBody(request, parseUpdateSet), (set) => productService.updateSet(Number(id) || 0, set)),

  setActive: (request: NextRequest, id: string) =>
    handleWrite("ẩn / mở bán", jsonBody(request, parseProductActive), ({ isActive }) => productService.setActive(id, isActive)),

  saveListing: (request: NextRequest, id: string) =>
    handleWrite("lưu giá", jsonBody(request, parseSaveListing), (listing) => productService.saveListing(id, listing)),

  adjustStock: (request: NextRequest, id: string) =>
    handleWrite("đổi tồn kho", jsonBody(request, parseStockChange), (change) => productService.adjustStock(id, change)),

  uploadImage: (request: NextRequest, id: string) =>
    handleWrite("tải ảnh", () => readImage(request), (bytes) => productService.replaceImage(id, bytes)),

  removeImage: (id: string) =>
    handleWrite("xóa ảnh", async () => ({ ok: true, data: null }), () => productService.replaceImage(id, null)),
};
