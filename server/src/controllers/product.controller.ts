import type { RequestHandler } from "express";

import type { ParseResult } from "@shared/models/dto/card.dto";
import {
  parseCreateProduct,
  parseListProductsQuery,
  parseProductActive,
  parseProductInfo,
  parseSaveListing,
  parseStockChange,
  parseUpdateSet,
} from "@shared/models/dto/product.dto";

import { handle, queryOf, sendError } from "../lib/respond";
import { productService, type ProductActionResult } from "../services/product.service";

// Controller sản phẩm cho trang quản trị; mọi route đã qua requireStaff (routes/admin.routes.ts).

const FAILURE_STATUS = { invalid: 400, "not-found": 404, conflict: 409 } as const;

/** Khung chung của mọi thao tác ghi: `parse` kiểm tra body, `action` là việc cần làm với sản phẩm (hoặc set) `id`. */
const write = <Input, Output>(
  what: string,
  parse: (body: unknown) => ParseResult<Input>,
  action: (id: string, input: Input) => Promise<ProductActionResult<Output>>,
  successStatus = 200,
): RequestHandler =>
  handle(
    what,
    async (request, response) => {
      const input = parse(request.body);
      if (!input.ok) return sendError(request, response, 400, input.error);
      const result = await action(String(request.params.id), input.data);
      if (!result.ok) return sendError(request, response, FAILURE_STATUS[result.reason], result.error);
      response.status(successStatus).json({ data: result.data });
    },
    (t) => t.saveFailed,
  );

const noBody = (): ParseResult<null> => ({ ok: true, data: null });

export const productController = {
  /** Bộ lọc trên URL sai: 400 nhưng vẫn kèm thống kê để trang hiện được các tab. */
  list: handle("danh sách sản phẩm", async (request, response) => {
    const query = parseListProductsQuery(queryOf(request));
    const { stats, page } = await productService.listProducts(query.ok ? query.data : null);
    if (!query.ok) return sendError(request, response, 400, query.error, { stats });
    response.json({ data: page, stats });
  }),

  options: handle("lựa chọn của form sản phẩm", async (_request, response) => {
    response.json({ data: await productService.getFormOptions() });
  }),

  detail: handle("chi tiết sản phẩm", async (request, response) => {
    const product = await productService.getProduct(String(request.params.id));
    if (!product) return sendError(request, response, 404, (t) => t.product.notFound);
    response.json({ data: product });
  }),

  create: write("thêm sản phẩm", parseCreateProduct, (_id, product) => productService.createProduct(product), 201),
  updateInfo: write("sửa sản phẩm", parseProductInfo, (id, info) => productService.updateInfo(id, info)),
  updateSet: write("sửa set", parseUpdateSet, (id, set) => productService.updateSet(Number(id) || 0, set)),
  setActive: write("ẩn / mở bán", parseProductActive, (id, { isActive }) => productService.setActive(id, isActive)),
  saveListing: write("lưu giá", parseSaveListing, (id, listing) => productService.saveListing(id, listing)),
  adjustStock: write("đổi tồn kho", parseStockChange, (id, change) => productService.adjustStock(id, change)),
  removeImage: write("xóa ảnh", noBody, (id) => productService.replaceImage(id, null)),

  /** File nằm trong request.file (middleware/upload.ts). */
  uploadImage: handle(
    "tải ảnh",
    async (request, response) => {
      if (!request.file?.size) return sendError(request, response, 400, (t) => t.product.chooseImage);
      const result = await productService.replaceImage(String(request.params.id), request.file.buffer);
      if (!result.ok) return sendError(request, response, FAILURE_STATUS[result.reason], result.error);
      response.json({ data: result.data });
    },
    (t) => t.saveFailed,
  ),
};
