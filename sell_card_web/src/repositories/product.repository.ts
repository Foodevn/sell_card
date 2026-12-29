import "server-only";

import type { PostgrestError, QueryData } from "@supabase/supabase-js";

import { CARD_CONDITIONS } from "@/constants/card-conditions";
import { isGameCode } from "@/constants/games";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { CreateProductDto, ProductInfoDto, SaveListingDto, StockChangeDto, UpdateSetDto } from "@/models/dto/product.dto";
import type { AdminProduct, CardSetOption, InventoryChange, ProductTypeOption } from "@/models/product.model";

// Repository sản phẩm cho trang quản trị: đọc cả hàng đang ẩn và số tồn thật bằng khóa secret (bỏ qua RLS),
// nên người gọi (service / Route Handler) PHẢI kiểm tra quyền trước. Danh mục cho khách ở card.repository.ts.
// Ghi qua các hàm ở sql/tcg_shop_schema.sql phần 6c để giá, tồn kho và lịch sử khớp nhau trong một giao dịch.

const PRODUCT_SELECT = `
  id, name, set_id, language, finish, first_edition, is_active, created_at,
  grading_company, grade_score, cert_number, image_url, art_from, art_to,
  product_types!inner(code, name, category),
  card_sets(code, name, games(slug)),
  cards(card_number, rarity, image_url),
  listings(id, condition, price, stock, reserved, is_active)
`;

/** PostgREST của Supabase trả tối đa 1000 dòng một request: đọc từng đợt tới hết. */
const PAGE_SIZE = 1000;
const INVENTORY_LIMIT = 30;
const IMAGE_BUCKET = "product-images";

const selectProducts = () => createAdminClient().from("products").select(PRODUCT_SELECT);
type ProductRow = QueryData<ReturnType<typeof selectProducts>>[number];

const conditionRank = (condition: ProductRow["listings"][number]["condition"]) =>
  condition === null ? -1 : CARD_CONDITIONS.indexOf(condition);

function toAdminProduct(row: ProductRow): AdminProduct {
  const type = row.product_types;
  const isAccessory = type.category === "accessory";
  const game = row.card_sets?.games.slug ?? "";
  return {
    id: row.id,
    game: isGameCode(game) ? game : null,
    productType: type.category,
    typeCode: type.code,
    typeName: type.name,
    name: row.name,
    setId: row.set_id,
    // Cùng quy ước với mappers/card.mapper.ts: "set" của phụ kiện là nhóm phụ kiện (quyết định hình vẽ tạm).
    setCode: (isAccessory ? type.code : row.card_sets?.code) ?? "",
    setName: (isAccessory ? type.name : row.card_sets?.name) ?? "",
    number: row.cards?.card_number ?? "",
    rarity: row.cards?.rarity ?? type.name,
    language: row.language,
    finish: row.finish,
    firstEdition: row.first_edition,
    imageUrl: row.image_url ?? row.cards?.image_url ?? null,
    art: { from: row.art_from, to: row.art_to },
    grade: row.grading_company
      ? { company: row.grading_company, score: row.grade_score ?? "", certNumber: row.cert_number ?? "" }
      : null,
    isActive: row.is_active,
    createdAt: new Date(row.created_at),
    listings: [...row.listings]
      .sort((a, b) => conditionRank(a.condition) - conditionRank(b.condition))
      .map((listing) => ({
        id: listing.id,
        condition: listing.condition,
        priceVnd: listing.price,
        stock: listing.stock,
        reserved: listing.reserved,
        isActive: listing.is_active,
      })),
  };
}

const PRODUCT_WRITE_ERROR_CODES = [
  "TYPE_NOT_FOUND",
  "PRODUCT_NOT_FOUND",
  "CATEGORY_CHANGED",
  "SET_EXISTS",
  "SET_NOT_FOUND",
  "GRADE_REQUIRED",
  "DUPLICATE_PRODUCT",
  "INVALID_CONDITION",
  "NO_ACTIVE_LISTING",
  "INVALID_QUANTITY",
  "LISTING_NOT_FOUND",
  "STOCK_TOO_LOW",
  "SLAB_SINGLE",
  "FUNCTIONS_MISSING",
] as const;
export type ProductWriteErrorCode = (typeof PRODUCT_WRITE_ERROR_CODES)[number];

/** Lỗi nghiệp vụ khi ghi sản phẩm; service dịch sang tiếng Việt. */
export class ProductWriteError extends Error {
  constructor(
    readonly code: ProductWriteErrorCode,
    readonly detail: string | null = null,
  ) {
    super(detail ? `${code}:${detail}` : code);
    this.name = "ProductWriteError";
  }
}

function writeError(error: PostgrestError): Error {
  // PGRST202: API không thấy hàm, tức là database thiếu phần 6c của sql/tcg_shop_schema.sql.
  if (error.code === "PGRST202") return new ProductWriteError("FUNCTIONS_MISSING");
  const match = /^([A-Z_]+)(?::(.+))?$/.exec(error.message);
  const code = PRODUCT_WRITE_ERROR_CODES.find((item) => item === match?.[1]);
  if (code) return new ProductWriteError(code, match?.[2] ?? null);
  return new Error(`Ghi sản phẩm thất bại: ${error.message}`, { cause: error });
}

const readError = (error: { message: string }) => new Error(`Đọc sản phẩm thất bại: ${error.message}`, { cause: error });

const infoPayload = (info: ProductInfoDto) => ({
  type_code: info.typeCode,
  name: info.name,
  set_id: info.setId,
  new_set: info.newSet && {
    game: info.newSet.game,
    code: info.newSet.code,
    name: info.newSet.name,
    release_date: info.newSet.releaseDate,
  },
  card_number: info.number,
  rarity: info.rarity,
  language: info.language,
  finish: info.finish,
  first_edition: info.firstEdition,
  grading_company: info.grade?.company ?? null,
  grade_score: info.grade?.score ?? null,
  cert_number: info.grade?.certNumber ?? null,
});

export const productRepository = {
  async findAll(): Promise<AdminProduct[]> {
    const rows: ProductRow[] = [];
    for (;;) {
      const { data, error } = await selectProducts()
        .order("created_at", { ascending: false })
        .order("id")
        .range(rows.length, rows.length + PAGE_SIZE - 1);
      if (error) throw readError(error);
      rows.push(...data);
      if (data.length < PAGE_SIZE) return rows.map(toAdminProduct);
    }
  },

  async findById(id: string): Promise<AdminProduct | null> {
    const { data, error } = await selectProducts().eq("id", id).maybeSingle();
    if (error) throw readError(error);
    return data && toAdminProduct(data);
  },

  /** Các lần đổi kho gần nhất, mới nhất trước. */
  async findInventory(product: AdminProduct): Promise<InventoryChange[]> {
    const conditions = new Map(product.listings.map((listing) => [listing.id, listing.condition]));
    const { data, error } = await createAdminClient()
      .from("inventory_transactions")
      .select("id, listing_id, type, quantity, unit_cost, note, created_at")
      .in("listing_id", [...conditions.keys()])
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(INVENTORY_LIMIT);
    if (error) throw readError(error);
    return data.map((row) => ({
      id: row.id,
      condition: conditions.get(row.listing_id) ?? null,
      type: row.type,
      quantity: row.quantity,
      unitCostVnd: row.unit_cost,
      note: row.note,
      createdAt: new Date(row.created_at),
    }));
  },

  async findTypes(): Promise<ProductTypeOption[]> {
    const { data, error } = await createAdminClient()
      .from("product_types")
      .select("code, name, category")
      .eq("is_active", true)
      .order("sort_order");
    if (error) throw readError(error);
    return data;
  },

  /** Set mới phát hành trước. Bỏ qua game chưa khai báo trong constants/games.ts (shop không hiện được). */
  async findSets(): Promise<CardSetOption[]> {
    const { data, error } = await createAdminClient()
      .from("card_sets")
      .select("id, code, name, release_date, games(slug)")
      .order("release_date", { ascending: false, nullsFirst: false })
      .order("code");
    if (error) throw readError(error);
    return data.flatMap(({ games, release_date, ...set }) =>
      isGameCode(games.slug) ? [{ ...set, game: games.slug, releaseDate: release_date }] : [],
    );
  },

  /** false nếu không có set này. */
  async updateSet(id: number, { name, releaseDate }: UpdateSetDto): Promise<boolean> {
    const { data, error } = await createAdminClient()
      .from("card_sets")
      .update({ name, release_date: releaseDate })
      .eq("id", id)
      .select("id");
    if (error) throw new Error(`Lưu set thất bại: ${error.message}`, { cause: error });
    return data.length > 0;
  },

  /** Trả về id sản phẩm mới. Lỗi nghiệp vụ của mọi hàm ghi: ProductWriteError. */
  async create(product: CreateProductDto, slug: string): Promise<string> {
    const { data, error } = await createAdminClient().rpc("save_product", {
      p_product: {
        ...infoPayload(product),
        id: null,
        slug,
        listings: product.listings.map((listing) => ({
          condition: listing.condition,
          price: listing.priceVnd,
          stock: listing.stock,
          unit_cost: listing.unitCostVnd,
        })),
      },
    });
    if (error) throw writeError(error);
    return data;
  },

  async updateInfo(id: string, info: ProductInfoDto): Promise<void> {
    const { error } = await createAdminClient().rpc("save_product", { p_product: { ...infoPayload(info), id } });
    if (error) throw writeError(error);
  },

  async setActive(id: string, isActive: boolean): Promise<void> {
    const { error } = await createAdminClient().rpc("set_product_active", { p_product_id: id, p_is_active: isActive });
    if (error) throw writeError(error);
  },

  async saveListing(id: string, listing: SaveListingDto): Promise<void> {
    const { error } = await createAdminClient().rpc("save_listing", {
      p_product_id: id,
      p_condition: listing.condition,
      p_price: listing.priceVnd,
      p_is_active: listing.isActive,
    });
    if (error) throw writeError(error);
  },

  async adjustStock(id: string, change: StockChangeDto): Promise<void> {
    const { error } = await createAdminClient().rpc("adjust_stock", {
      p_product_id: id,
      p_listing_id: change.listingId,
      p_type: change.type,
      p_quantity: change.quantity,
      p_unit_cost: change.unitCostVnd,
      p_note: change.note,
    });
    if (error) throw writeError(error);
  },

  /**
   * Thay ảnh (null: xóa ảnh). Mỗi lần một tên file mới để trình duyệt và CDN không hiện ảnh cũ;
   * ảnh cũ trong bucket chỉ xóa sau khi sản phẩm đã trỏ sang ảnh mới.
   */
  async replaceImage(id: string, image: { bytes: Uint8Array; contentType: string; extension: string } | null): Promise<void> {
    const supabase = createAdminClient();
    const bucket = supabase.storage.from(IMAGE_BUCKET);

    const { data: current, error: findError } = await supabase.from("products").select("image_url").eq("id", id).single();
    if (findError) throw readError(findError);

    let path: string | null = null;
    if (image) {
      path = `${id}/${crypto.randomUUID()}.${image.extension}`;
      const { error } = await bucket.upload(path, image.bytes, { contentType: image.contentType, cacheControl: "31536000" });
      if (error) {
        if (/bucket not found/i.test(error.message)) throw new ProductWriteError("FUNCTIONS_MISSING");
        throw new Error(`Tải ảnh lên thất bại: ${error.message}`, { cause: error });
      }
    }

    // URL công khai theo địa chỉ trình duyệt dùng (server có thể gọi Supabase qua SUPABASE_INTERNAL_URL).
    const publicPrefix = `${getSupabaseConfig().url.replace(/\/+$/, "")}/storage/v1/object/public/${IMAGE_BUCKET}/`;
    const { error } = await supabase
      .from("products")
      .update({ image_url: path && publicPrefix + path })
      .eq("id", id);
    if (error) {
      if (path) await bucket.remove([path]);
      throw new Error(`Lưu ảnh thất bại: ${error.message}`, { cause: error });
    }

    if (current.image_url?.startsWith(publicPrefix)) {
      const { error: removeError } = await bucket.remove([current.image_url.slice(publicPrefix.length)]);
      // Sản phẩm đã đúng, chỉ còn file thừa: không báo lỗi cho nhân viên.
      if (removeError) console.warn(`[products] không xóa được ảnh cũ của ${id}: ${removeError.message}`);
    }
  },
};
