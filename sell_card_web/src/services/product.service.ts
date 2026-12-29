import "server-only";

import { cache } from "react";

import { PRODUCT_STATES, type ProductSortOption, type ProductState } from "@/constants/admin-products";
import { ROUTES } from "@/constants/routes";
import { requireStaff } from "@/lib/auth/session";
import { normalize } from "@/lib/text";
import {
  matchesState,
  toAdminProductDto,
  toInventoryChangeDto,
  type AdminProductDetailDto,
  type AdminProductDto,
  type CreateProductDto,
  type ListProductsQueryDto,
  type ProductFormOptionsDto,
  type ProductInfoDto,
  type ProductPageDto,
  type ProductStatsDto,
  type SaveListingDto,
  type StockChangeDto,
  type UpdateSetDto,
} from "@/models/dto/product.dto";
import { productRepository, ProductWriteError, type ProductWriteErrorCode } from "@/repositories/product.repository";

// Service sản phẩm cho trang quản trị. Hàm đọc tự kiểm tra người xem là nhân viên (repository bỏ qua RLS);
// hàm ghi do Route Handler gọi sau assertStaff().

const ensureStaff = cache((nextPath: string) => requireStaff(nextPath));

/** Đọc một lần cho mỗi lượt render (trang danh sách cần cả bảng lẫn thống kê). */
const loadProducts = cache(async (): Promise<AdminProductDto[]> => (await productRepository.findAll()).map(toAdminProductDto));

const collator = new Intl.Collator("vi", { numeric: true });
const totalAvailable = (product: AdminProductDto) => product.listings.reduce((sum, listing) => sum + listing.available, 0);
const highestPrice = (product: AdminProductDto) => Math.max(0, ...product.listings.map((listing) => listing.priceVnd));

const SORTERS: Record<ProductSortOption, (a: AdminProductDto, b: AdminProductDto) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  name: (a, b) => collator.compare(a.name, b.name),
  "stock-asc": (a, b) => totalAvailable(a) - totalAvailable(b),
  "price-desc": (a, b) => highestPrice(b) - highestPrice(a),
};

function matchesKeyword(product: AdminProductDto, keyword: string): boolean {
  const haystack = normalize(
    [product.id, product.name, product.setCode, product.setName, product.number, product.grade?.certNumber ?? ""].join(" "),
  );
  return normalize(keyword)
    .split(/\s+/)
    .every((token) => haystack.includes(token));
}

export type ProductActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; reason: "invalid" | "not-found" | "conflict" | "setup"; error: string };

type Failure = Extract<ProductActionResult, { ok: false }>;
const fail = (reason: Failure["reason"], error: string): Failure => ({ ok: false, reason, error });

const ERRORS: Record<ProductWriteErrorCode, (detail: string | null) => Failure> = {
  TYPE_NOT_FOUND: () => fail("invalid", "Loại sản phẩm không còn dùng. Tải lại trang rồi chọn loại khác."),
  PRODUCT_NOT_FOUND: () => fail("not-found", "Không tìm thấy sản phẩm này."),
  CATEGORY_CHANGED: () => fail("invalid", "Không đổi được sang nhóm khác (ví dụ thẻ lẻ thành hàng seal). Hãy thêm sản phẩm mới."),
  SET_EXISTS: () => fail("conflict", "Game này đã có set với mã đó. Chọn set trong danh sách."),
  SET_NOT_FOUND: () => fail("invalid", "Chọn set của sản phẩm."),
  GRADE_REQUIRED: () => fail("invalid", "Nhập hãng chấm, điểm và số chứng nhận."),
  DUPLICATE_PRODUCT: (id) => fail("conflict", `Sản phẩm này đã có (mã ${id}). Mở sản phẩm đó để thêm tình trạng hoặc nhập hàng.`),
  INVALID_CONDITION: () => fail("invalid", "Chỉ thẻ lẻ bán theo tình trạng, và mỗi dòng thẻ lẻ phải có tình trạng."),
  NO_ACTIVE_LISTING: () => fail("conflict", "Sản phẩm đang bán cần ít nhất một lựa chọn đang bán. Muốn ngừng bán thì ẩn cả sản phẩm."),
  INVALID_QUANTITY: () => fail("invalid", "Số lượng không hợp lệ."),
  LISTING_NOT_FOUND: () => fail("not-found", "Không tìm thấy lựa chọn này. Tải lại trang rồi thử lại."),
  STOCK_TOO_LOW: (max) => fail("conflict", `Chỉ bớt được tối đa ${max}, không tính hàng đang giữ cho đơn chờ xác nhận.`),
  SLAB_SINGLE: () =>
    fail("conflict", "Mỗi số chứng nhận là một thẻ duy nhất nên tồn kho tối đa 1. Có thêm thẻ khác thì thêm sản phẩm mới."),
  FUNCTIONS_MISSING: () =>
    fail(
      "setup",
      "Database thiếu hàm hoặc kho ảnh nên chưa lưu được. Báo người quản lý web: chạy riêng phần 6 và phần 10 của " +
        "sql/tcg_shop_schema.sql trong Supabase. Không chạy cả file, vì sẽ xóa hết dữ liệu shop.",
    ),
};

async function write<T>(action: () => Promise<T>): Promise<ProductActionResult<T>> {
  try {
    return { ok: true, data: await action() };
  } catch (error) {
    if (error instanceof ProductWriteError) return ERRORS[error.code](error.detail);
    throw error;
  }
}

/** Trường bắt buộc theo nhóm sản phẩm. */
async function checkInfo(info: ProductInfoDto): Promise<Failure | null> {
  const type = (await productRepository.findTypes()).find((item) => item.code === info.typeCode);
  if (!type) return ERRORS.TYPE_NOT_FOUND(null);
  if (type.category === "accessory") return null;
  if (!info.newSet && !info.setId) return ERRORS.SET_NOT_FOUND(null);
  if (type.category === "sealed") return null;
  if (!info.number) return fail("invalid", "Nhập số thứ tự in trên thẻ.");
  if (!info.rarity) return fail("invalid", "Nhập độ hiếm.");
  if (type.category === "graded" && !info.grade) return ERRORS.GRADE_REQUIRED(null);
  return null;
}

/** "rare", "RARE" -> "Rare" nếu shop đã có: bộ lọc độ hiếm phân biệt hoa thường, không để một độ hiếm thành hai. */
async function withKnownRarity<T extends ProductInfoDto>(info: T, productId?: string): Promise<T> {
  if (!info.rarity) return info;
  const typed = info.rarity;
  const counts = new Map<string, number>();
  for (const { id, rarity } of await productRepository.findAll()) {
    // Không tính chính sản phẩm đang sửa, để sửa được cách viết khi chỉ có mình nó dùng.
    if (id !== productId && rarity.toLowerCase() === typed.toLowerCase()) counts.set(rarity, (counts.get(rarity) ?? 0) + 1);
  }
  const [known] = [...counts].sort(([, a], [, b]) => b - a)[0] ?? [typed];
  return { ...info, rarity: known };
}

const slugify = (text: string) =>
  normalize(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

/** id trên URL, vd. "sv08-238-191-pikachu-ex-jp". Có tiền tố nên không trùng trang /admin/products/new. */
async function buildSlug(info: ProductInfoDto): Promise<string> {
  const setCode = info.newSet?.code ?? (await productRepository.findSets()).find((set) => set.id === info.setId)?.code ?? "acc";
  return slugify(
    [
      setCode,
      info.number,
      info.name,
      info.language !== "EN" && info.language,
      info.finish === "reverse-holo" && "reverse",
      info.firstEdition && "1st",
      info.grade && `${info.grade.company} ${info.grade.score}`,
    ]
      .filter(Boolean)
      .join(" "),
  ) || "sp";
}

/** Nhận dạng ảnh theo byte đầu file, không tin tên file hay Content-Type trình duyệt gửi. */
function detectImage(bytes: Uint8Array): { contentType: string; extension: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { contentType: "image/jpeg", extension: "jpg" };
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return { contentType: "image/png", extension: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { contentType: "image/webp", extension: "webp" };
  return null;
}

export const productService = {
  async listProducts(query: ListProductsQueryDto): Promise<ProductPageDto> {
    await ensureStaff(ROUTES.adminProducts);
    const { q, type, game, state } = query;
    const found = (await loadProducts())
      .filter(
        (product) =>
          (!type || product.productType === type) &&
          (!game || product.game === game) &&
          (!state || matchesState(product, state)) &&
          (!q || matchesKeyword(product, q)),
      )
      .sort(SORTERS[query.sort]);

    const pageCount = Math.max(1, Math.ceil(found.length / query.limit));
    const page = Math.min(query.page, pageCount);
    const start = (page - 1) * query.limit;
    return { items: found.slice(start, start + query.limit), total: found.length, page, pageCount, limit: query.limit };
  },

  async getStats(): Promise<ProductStatsDto> {
    await ensureStaff(ROUTES.adminProducts);
    const products = await loadProducts();
    const byState = Object.fromEntries(
      PRODUCT_STATES.map((state) => [state, products.filter((product) => matchesState(product, state)).length]),
    ) as Record<ProductState, number>;
    return { total: products.length, byState };
  },

  /** cache(): trang chi tiết gọi hai lần (tiêu đề và nội dung). */
  getProduct: cache(async (id: string): Promise<AdminProductDetailDto | null> => {
    await ensureStaff(ROUTES.adminProduct(id));
    const product = await productRepository.findById(id);
    if (!product) return null;
    const inventory = await productRepository.findInventory(product);
    return { ...toAdminProductDto(product), inventory: inventory.map(toInventoryChangeDto) };
  }),

  async getFormOptions(): Promise<ProductFormOptionsDto> {
    await ensureStaff(ROUTES.adminProducts);
    const [types, sets, products] = await Promise.all([
      productRepository.findTypes(),
      productRepository.findSets(),
      loadProducts(),
    ]);
    const rarities = new Set(
      products.filter(({ productType }) => productType === "single" || productType === "graded").map(({ rarity }) => rarity),
    );
    return { types, sets, rarities: [...rarities].sort(collator.compare) };
  },

  async createProduct(product: CreateProductDto): Promise<ProductActionResult<{ id: string }>> {
    const invalid = await checkInfo(product);
    if (invalid) return invalid;
    const slug = await buildSlug(product);
    const saved = await withKnownRarity(product);
    return write(async () => ({ id: await productRepository.create(saved, slug) }));
  },

  async updateInfo(id: string, info: ProductInfoDto): Promise<ProductActionResult> {
    const invalid = await checkInfo(info);
    if (invalid) return invalid;
    const saved = await withKnownRarity(info, id);
    return write(async () => (await productRepository.updateInfo(id, saved), null));
  },

  async updateSet(id: number, set: UpdateSetDto): Promise<ProductActionResult> {
    return (await productRepository.updateSet(id, set)) ? { ok: true, data: null } : fail("not-found", "Không tìm thấy set này.");
  },

  setActive(id: string, isActive: boolean): Promise<ProductActionResult> {
    return write(async () => (await productRepository.setActive(id, isActive), null));
  },

  saveListing(id: string, listing: SaveListingDto): Promise<ProductActionResult> {
    return write(async () => (await productRepository.saveListing(id, listing), null));
  },

  adjustStock(id: string, change: StockChangeDto): Promise<ProductActionResult> {
    return write(async () => (await productRepository.adjustStock(id, change), null));
  },

  /** bytes null: xóa ảnh. */
  async replaceImage(id: string, bytes: Uint8Array | null): Promise<ProductActionResult> {
    const type = bytes && detectImage(bytes);
    if (bytes && !type) return fail("invalid", "File không phải ảnh JPG, PNG hoặc WebP.");
    if (!(await productRepository.findById(id))) return ERRORS.PRODUCT_NOT_FOUND(null);
    return write(async () => (await productRepository.replaceImage(id, bytes && type && { bytes, ...type }), null));
  },
};
