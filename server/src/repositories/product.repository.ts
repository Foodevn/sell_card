import type { InventoryType } from "@shared/constants/admin-products";
import type { CardCondition } from "@shared/constants/card-conditions";
import { CARD_CONDITIONS } from "@shared/constants/card-conditions";
import { isGameCode } from "@shared/constants/games";
import type { ProductType } from "@shared/constants/products";
import { OPENING_STOCK_NOTE } from "@shared/lib/auto-notes";
import type { CreateProductDto, ProductInfoDto, SaveListingDto, StockChangeDto, UpdateSetDto } from "@shared/models/dto/product.dto";
import type { AdminProduct, CardSetOption, InventoryChange, ProductTypeOption } from "@shared/models/product.model";

import { execute, isDuplicateError, select, selectOne, transaction, type Db } from "../db/pool";
import { todayInVietnam } from "../lib/time";
import { selectProducts, type ProductWithListings } from "./product-rows";

// Repository sản phẩm cho trang quản trị: đọc cả hàng đang ẩn và số tồn thật, nên người gọi phải kiểm tra quyền trước.
// Danh mục cho khách ở card.repository.ts.
// Mỗi thao tác ghi là một giao dịch: sản phẩm, lựa chọn bán, lịch sử kho và lịch sử giá luôn khớp nhau.

const INVENTORY_LIMIT = 30;

function toAdminProduct(row: ProductWithListings): AdminProduct {
  const isAccessory = row.category === "accessory";
  const game = row.game_slug ?? "";
  return {
    id: row.id,
    game: isGameCode(game) ? game : null,
    productType: row.category,
    typeCode: row.type_code,
    typeName: row.type_name,
    name: row.name,
    setId: row.set_id,
    // Cùng quy ước với mappers/card.mapper.ts: "set" của phụ kiện là nhóm phụ kiện (quyết định hình vẽ tạm).
    setCode: (isAccessory ? row.type_code : row.set_code) ?? "",
    setName: (isAccessory ? row.type_name : row.set_name) ?? "",
    number: row.card_number ?? "",
    rarity: row.card_rarity ?? row.type_name,
    language: row.language,
    finish: row.finish,
    firstEdition: row.first_edition,
    imageUrl: row.image_url ?? row.card_image_url,
    art: { from: row.art_from, to: row.art_to },
    grade: row.grading_company
      ? { company: row.grading_company, score: row.grade_score ?? "", certNumber: row.cert_number ?? "" }
      : null,
    isActive: row.is_active,
    createdAt: row.created_at,
    listings: row.listings.map((listing) => ({
      id: listing.id,
      condition: listing.card_condition,
      priceVnd: listing.price,
      stock: listing.stock,
      reserved: listing.reserved,
      isActive: listing.is_active,
    })),
  };
}

export type ProductWriteErrorCode =
  | "TYPE_NOT_FOUND"
  | "PRODUCT_NOT_FOUND"
  | "CATEGORY_CHANGED"
  | "SET_EXISTS"
  | "SET_NOT_FOUND"
  | "GRADE_REQUIRED"
  | "DUPLICATE_PRODUCT"
  | "INVALID_CONDITION"
  | "NO_ACTIVE_LISTING"
  | "INVALID_QUANTITY"
  | "LISTING_NOT_FOUND"
  | "STOCK_TOO_LOW"
  | "SLAB_SINGLE";

/** Lỗi nghiệp vụ khi ghi sản phẩm; ném ra trong giao dịch thì mọi thay đổi được hủy. Service dịch sang câu cho người dùng. */
export class ProductWriteError extends Error {
  constructor(
    readonly code: ProductWriteErrorCode,
    readonly detail: string | null = null,
  ) {
    super(detail ? `${code}:${detail}` : code);
    this.name = "ProductWriteError";
  }
}

// ---- Các bước dùng chung trong giao dịch

/** Khóa sản phẩm, trả về nhóm sản phẩm. */
async function lockProduct(id: string, tx: Db) {
  const product = await selectOne<{ card_id: number | null; print_group: string; is_active: boolean; type_id: number }>(
    "SELECT card_id, print_group, is_active, type_id FROM products WHERE id = ? FOR UPDATE",
    [id],
    tx,
  );
  if (!product) throw new ProductWriteError("PRODUCT_NOT_FOUND");
  const type = await selectOne<{ category: ProductType }>("SELECT category FROM product_types WHERE id = ?", [product.type_id], tx);
  return { ...product, category: type!.category };
}

/** Sản phẩm đang bán phải có ít nhất một lựa chọn đang bán (không thì trang sản phẩm không có giá). */
async function assertSellable(id: string, tx: Db): Promise<void> {
  const broken = await selectOne(
    `SELECT 1 FROM products p
     WHERE p.id = ? AND p.is_active AND NOT EXISTS (SELECT 1 FROM listings l WHERE l.product_id = p.id AND l.is_active)`,
    [id],
    tx,
  );
  if (broken) throw new ProductWriteError("NO_ACTIVE_LISTING");
}

/** Ghi giá tháng này vào biểu đồ, theo tình trạng đang theo dõi. Tình trạng đó đang ẩn thì giữ nguyên giá đã ghi. */
async function recordPrice(id: string, tx: Db): Promise<void> {
  // ORDER BY trên ENUM xếp theo thứ tự khai báo (NM trước); MIN() thì xếp theo chữ nên không dùng được.
  await execute(
    `UPDATE products p
     SET price_condition = (SELECT l.card_condition FROM listings l WHERE l.product_id = p.id ORDER BY l.card_condition LIMIT 1)
     WHERE p.id = ? AND p.price_condition IS NULL`,
    [id],
    tx,
  );
  const tracked = await selectOne<{ price: number }>(
    `SELECT l.price FROM listings l JOIN products p ON p.id = l.product_id
     WHERE l.product_id = ? AND l.is_active AND l.card_condition <=> p.price_condition`,
    [id],
    tx,
  );
  if (!tracked) return;
  const month = `${todayInVietnam().slice(0, 7)}-01`;
  await execute(
    "INSERT INTO price_history (product_id, month, price) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE price = ?",
    [id, month, tracked.price, tracked.price],
    tx,
  );
}

/** Thêm tình trạng mới, hoặc đổi giá / ẩn / mở bán lại tình trạng đã có. Không đụng tới tồn kho. Trả về id listing. */
async function saveListing(productId: string, listing: SaveListingDto, tx: Db): Promise<string> {
  const { category } = await lockProduct(productId, tx);
  // Chỉ thẻ lẻ bán theo tình trạng.
  if ((category === "single") !== (listing.condition !== null)) throw new ProductWriteError("INVALID_CONDITION");

  const id = ["l", productId, listing.condition?.toLowerCase()].filter(Boolean).join("-");
  const existing = await selectOne<{ id: string }>(
    "SELECT id FROM listings WHERE product_id = ? AND card_condition <=> ? FOR UPDATE",
    [productId, listing.condition],
    tx,
  );
  if (existing) {
    await execute("UPDATE listings SET price = ?, is_active = ? WHERE id = ?", [listing.priceVnd, listing.isActive, existing.id], tx);
  } else {
    await execute(
      "INSERT INTO listings (id, product_id, card_condition, price, is_active) VALUES (?, ?, ?, ?, ?)",
      [id, productId, listing.condition, listing.priceVnd, listing.isActive],
      tx,
    );
  }
  await assertSellable(productId, tx);
  await recordPrice(productId, tx);
  return existing?.id ?? id;
}

/**
 * Nhập hàng (số dương) hoặc điều chỉnh sau kiểm kho (dương / âm). Cộng / trừ vào tồn hiện tại, không ghi đè,
 * nên không làm mất đơn vừa đặt cùng lúc.
 */
async function adjustStock(productId: string, change: StockChangeDto, tx: Db): Promise<void> {
  const { listingId, type, quantity } = change;
  if (quantity === 0 || (type === "purchase" && quantity < 0)) throw new ProductWriteError("INVALID_QUANTITY");

  const listing = await selectOne<{ stock: number; reserved: number }>(
    "SELECT stock, reserved FROM listings WHERE id = ? AND product_id = ? FOR UPDATE",
    [listingId, productId],
    tx,
  );
  if (!listing) throw new ProductWriteError("LISTING_NOT_FOUND");
  // Thẻ đã chấm điểm: mỗi số chứng nhận là một món duy nhất nên tồn tối đa 1.
  if (quantity > 0 && listing.stock + quantity > 1) {
    const slab = await selectOne(
      "SELECT 1 FROM products p JOIN product_types t ON t.id = p.type_id WHERE p.id = ? AND t.category = 'graded'",
      [productId],
      tx,
    );
    if (slab) throw new ProductWriteError("SLAB_SINGLE");
  }
  // Không bớt vào phần đang giữ cho đơn chờ xác nhận.
  if (listing.stock + quantity < listing.reserved) {
    throw new ProductWriteError("STOCK_TOO_LOW", String(listing.stock - listing.reserved));
  }

  await execute("UPDATE listings SET stock = stock + ? WHERE id = ?", [quantity, listingId], tx);
  await execute(
    "INSERT INTO inventory_transactions (listing_id, type, quantity, unit_cost, note) VALUES (?, ?, ?, ?, ?)",
    [listingId, type, quantity, change.unitCostVnd, change.note?.trim() || null],
    tx,
  );
}

/** Set đã có, hoặc tạo set mới. null với phụ kiện. */
async function resolveSet(info: ProductInfoDto, category: ProductType, tx: Db): Promise<number | null> {
  if (category === "accessory") return null;
  if (info.newSet) {
    const { game, code, name, releaseDate } = info.newSet;
    try {
      const { insertId, affectedRows } = await execute(
        "INSERT INTO card_sets (game_id, code, name, release_date) SELECT id, ?, ?, ? FROM games WHERE slug = ?",
        [code, name, releaseDate, game],
        tx,
      );
      if (affectedRows === 0) throw new ProductWriteError("SET_NOT_FOUND");
      return insertId;
    } catch (error) {
      if (isDuplicateError(error)) throw new ProductWriteError("SET_EXISTS");
      throw error;
    }
  }
  const set = await selectOne<{ id: number }>("SELECT id FROM card_sets WHERE id = ?", [info.setId], tx);
  if (!set) throw new ProductWriteError("SET_NOT_FOUND");
  return set.id;
}

/** Lá bài gốc (thẻ lẻ, thẻ đã chấm điểm): dùng lại nếu đã có, không sửa lá đang dùng chung với sản phẩm khác. */
async function resolveCard(info: ProductInfoDto, category: ProductType, setId: number | null, tx: Db): Promise<number | null> {
  if (category !== "single" && category !== "graded") return null;
  const { insertId } = await execute(
    // LAST_INSERT_ID(id): đã có lá này thì insertId là id của lá đó.
    `INSERT INTO cards (set_id, card_number, rarity, name) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [setId, info.number, info.rarity, info.name],
    tx,
  );
  return insertId;
}

/** Thêm (id null, kèm slug gợi ý) hoặc sửa thông tin sản phẩm. Trả về id sản phẩm. */
async function saveInfo(info: ProductInfoDto, target: { id: string } | { slug: string }, tx: Db): Promise<string> {
  const id = "id" in target ? target.id : null;
  const type = await selectOne<{ id: number; category: ProductType }>("SELECT id, category FROM product_types WHERE code = ?", [info.typeCode], tx);
  if (!type) throw new ProductWriteError("TYPE_NOT_FOUND");
  const { category } = type;

  const old = id === null ? null : await lockProduct(id, tx);
  if (old && old.category !== category) throw new ProductWriteError("CATEGORY_CHANGED");

  const setId = await resolveSet(info, category, tx);
  const cardId = await resolveCard(info, category, setId, tx);
  const grade = category === "graded" ? info.grade : null;
  if (category === "graded" && !grade) throw new ProductWriteError("GRADE_REQUIRED");

  // Cùng lá, cùng bản in thì chỉ một trang sản phẩm (thêm tình trạng ở trang đó). Slab: trùng số chứng nhận.
  const duplicate = await selectOne<{ id: string }>(
    `SELECT p.id FROM products p JOIN product_types t ON t.id = p.type_id
     WHERE NOT (p.id <=> ?) AND t.category = ?
       AND ((? = 'single' AND p.card_id = ? AND p.language = ? AND p.finish = ? AND p.first_edition = ?)
         OR (? = 'graded' AND p.grading_company = ? AND p.cert_number = ?))
     LIMIT 1`,
    [id, category, category, cardId, info.language, info.finish, info.firstEdition, category, grade?.company ?? null, grade?.certNumber ?? null],
    tx,
  );
  if (duplicate) throw new ProductWriteError("DUPLICATE_PRODUCT", duplicate.id);

  // Bản in khác / slab của cùng lá hiện ở "Phiên bản khác" nhờ chung print_group.
  const sibling =
    cardId === null
      ? null
      : await selectOne<{ print_group: string }>(
          "SELECT print_group FROM products WHERE card_id = ? AND NOT (id <=> ?) ORDER BY created_at LIMIT 1",
          [cardId, id],
          tx,
        );

  const values = {
    type_id: type.id,
    set_id: setId,
    card_id: cardId,
    name: info.name,
    language: info.language,
    finish: info.finish,
    first_edition: info.firstEdition,
    grading_company: grade?.company ?? null,
    grade_score: grade?.score ?? null,
    cert_number: grade?.certNumber ?? null,
  };

  if (id !== null && old) {
    const row = { ...values, print_group: await printGroupAfterEdit(id, old, cardId, sibling?.print_group ?? null, tx) };
    await execute(`UPDATE products SET ${Object.keys(row).map((column) => `${column} = ?`).join(", ")} WHERE id = ?`, [...Object.values(row), id], tx);
    return id;
  }

  const newId = await freeProductId("slug" in target ? target.slug : "sp", tx);
  const row = { id: newId, ...values, print_group: sibling?.print_group ?? newId };
  await execute(`INSERT INTO products (${Object.keys(row).join(", ")}) VALUES (?)`, [Object.values(row)], tx);
  return newId;
}

async function printGroupAfterEdit(
  id: string,
  old: { card_id: number | null; print_group: string },
  cardId: number | null,
  siblingGroup: string | null,
  tx: Db,
): Promise<string> {
  if (cardId === old.card_id) return old.print_group;
  if (siblingGroup) return siblingGroup;
  // Sửa sang lá chưa có sản phẩm nào: tách khỏi lá cũ, trừ khi nhóm đang nối nhiều lá khác nhau
  // (bản EN - bản JP nối tay), lúc đó coi như chỉ sửa lỗi gõ và giữ nhóm.
  const linked = await selectOne("SELECT 1 FROM products WHERE print_group = ? AND id <> ? AND NOT (card_id <=> ?) LIMIT 1", [old.print_group, id, old.card_id], tx);
  return linked ? old.print_group : `card-${cardId}`;
}

/** slug, hoặc slug-2, slug-3... nếu đã có. */
async function freeProductId(slug: string, tx: Db): Promise<string> {
  for (let n = 1; ; n++) {
    const id = n === 1 ? slug : `${slug}-${n}`;
    if (!(await selectOne("SELECT 1 FROM products WHERE id = ?", [id], tx))) return id;
  }
}

/** Tình trạng tốt nhất trước: recordPrice theo dõi giá của nó. */
const conditionRank = (condition: CardCondition | null) => (condition === null ? -1 : CARD_CONDITIONS.indexOf(condition));

/** Lỗi nghiệp vụ của mọi hàm ghi: ProductWriteError. */
export const productRepository = {
  async findAll(): Promise<AdminProduct[]> {
    return (await selectProducts()).map(toAdminProduct);
  },

  async findById(id: string): Promise<AdminProduct | null> {
    const [product] = await selectProducts({ id });
    return product ? toAdminProduct(product) : null;
  },

  /** Các lần đổi kho gần nhất, mới nhất trước. */
  async findInventory(productId: string): Promise<InventoryChange[]> {
    const rows = await select<{
      id: number;
      card_condition: CardCondition | null;
      type: InventoryType;
      quantity: number;
      unit_cost: number | null;
      note: string | null;
      created_at: Date;
    }>(
      `SELECT i.id, l.card_condition, i.type, i.quantity, i.unit_cost, i.note, i.created_at
       FROM inventory_transactions i JOIN listings l ON l.id = i.listing_id
       WHERE l.product_id = ?
       ORDER BY i.created_at DESC, i.id DESC
       LIMIT ${INVENTORY_LIMIT}`,
      [productId],
    );
    return rows.map((row) => ({
      id: row.id,
      condition: row.card_condition,
      type: row.type,
      quantity: row.quantity,
      unitCostVnd: row.unit_cost,
      note: row.note,
      createdAt: row.created_at,
    }));
  },

  async findTypes(): Promise<ProductTypeOption[]> {
    return select<ProductTypeOption>("SELECT code, name, category FROM product_types WHERE is_active ORDER BY sort_order, id");
  },

  /** Set mới phát hành trước. Bỏ qua game chưa khai báo trong shared/src/constants/games.ts (shop không hiện được). */
  async findSets(): Promise<CardSetOption[]> {
    // DESC trong MySQL xếp NULL xuống cuối.
    const rows = await select<{ id: number; code: string; name: string; releaseDate: string | null; game: string }>(
      `SELECT s.id, s.code, s.name, s.release_date AS releaseDate, g.slug AS game
       FROM card_sets s JOIN games g ON g.id = s.game_id
       ORDER BY s.release_date DESC, s.code`,
    );
    return rows.flatMap(({ game, ...set }) => (isGameCode(game) ? [{ ...set, game }] : []));
  },

  /** false nếu không có set này. */
  async updateSet(id: number, { name, releaseDate }: UpdateSetDto): Promise<boolean> {
    const { affectedRows } = await execute("UPDATE card_sets SET name = ?, release_date = ? WHERE id = ?", [name, releaseDate, id]);
    return affectedRows > 0;
  },

  /** Trả về id sản phẩm mới. */
  async create(product: CreateProductDto, slug: string): Promise<string> {
    return transaction(async (tx) => {
      const id = await saveInfo(product, { slug }, tx);
      const listings = [...product.listings].sort((a, b) => conditionRank(a.condition) - conditionRank(b.condition));
      for (const { condition, priceVnd, stock, unitCostVnd } of listings) {
        const listingId = await saveListing(id, { condition, priceVnd, isActive: true }, tx);
        if (stock > 0) {
          await adjustStock(id, { listingId, type: "purchase", quantity: stock, unitCostVnd, note: OPENING_STOCK_NOTE }, tx);
        }
      }
      await assertSellable(id, tx);
      return id;
    });
  },

  async updateInfo(id: string, info: ProductInfoDto): Promise<void> {
    await transaction((tx) => saveInfo(info, { id }, tx));
  },

  /** Ẩn / mở bán cả sản phẩm (không xóa: đơn cũ còn trỏ tới). */
  async setActive(id: string, isActive: boolean): Promise<void> {
    await transaction(async (tx) => {
      await lockProduct(id, tx);
      await execute("UPDATE products SET is_active = ? WHERE id = ?", [isActive, id], tx);
      await assertSellable(id, tx);
    });
  },

  async saveListing(id: string, listing: SaveListingDto): Promise<void> {
    await transaction((tx) => saveListing(id, listing, tx));
  },

  async adjustStock(id: string, change: StockChangeDto): Promise<void> {
    await transaction((tx) => adjustStock(id, change, tx));
  },

  /** Đổi ảnh, trả về URL ảnh cũ để dọn file. */
  async setImage(id: string, imageUrl: string | null): Promise<string | null> {
    return transaction(async (tx) => {
      const current = await selectOne<{ image_url: string | null }>("SELECT image_url FROM products WHERE id = ? FOR UPDATE", [id], tx);
      if (!current) throw new ProductWriteError("PRODUCT_NOT_FOUND");
      await execute("UPDATE products SET image_url = ? WHERE id = ?", [imageUrl, id], tx);
      return current.image_url;
    });
  },
};
