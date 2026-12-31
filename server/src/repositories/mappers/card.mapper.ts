import { isGameCode } from "@shared/constants/games";
import type { Card, Listing, PricePoint } from "@shared/models/card.model";

import type { ListingRow, ProductWithListings } from "../product-rows";

// Mapper: một sản phẩm đọc từ database (kèm loại, set, lá bài, lựa chọn bán, lịch sử giá) -> model `Card` của app.
// Hàm thuần: không gọi database, không đọc giờ hệ thống. "Hôm nay" do repository truyền vào,
// để dữ liệu thô cache lâu được mà trạng thái pre-order vẫn đổi đúng ngày.

/** Ô "Độ hiếm" của phụ kiện. */
const ACCESSORY_RARITY = "Phụ kiện";

export interface PriceHistoryRow {
  product_id: string;
  /** Ngày 1 của tháng (YYYY-MM-01). */
  month: string;
  price: number;
}

export type CatalogProductRow = ProductWithListings & { price_history: PriceHistoryRow[] };

function toListings(rows: ListingRow[]): Listing[] {
  return rows.map((row) => ({
    id: row.id,
    condition: row.card_condition,
    priceVnd: row.price,
    // Bán được = trong kho - đang giữ cho đơn pending.
    stock: Math.max(0, row.stock - row.reserved),
  }));
}

const HISTORY_MONTHS = 6;

/**
 * Giá 6 tháng gần nhất (tính cả tháng này), tăng dần. Database chỉ có dòng ở tháng có lưu giá, tháng không đổi giá
 * thì lấy giá của lần lưu gần nhất trước đó; tháng trước lần lưu đầu tiên thì bỏ qua.
 */
function toPriceHistory(rows: PriceHistoryRow[], today: string): PricePoint[] {
  const sorted = [...rows].sort((a, b) => a.month.localeCompare(b.month));
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: HISTORY_MONTHS }, (_, index) =>
    new Date(Date.UTC(year, month - HISTORY_MONTHS + index, 1)).toISOString().slice(0, 10),
  ).flatMap((start) => {
    // month trong DB là ngày 1 của tháng (YYYY-MM-01).
    const known = sorted.findLast((row) => row.month <= start);
    return known ? [{ month: start.slice(0, 7), priceVnd: known.price }] : [];
  });
}

/** Thẻ lẻ / slab: độ hiếm của lá; hàng seal: tên loại hộp (Booster Box, ETB...); phụ kiện: "Phụ kiện". */
function rarityOf(row: CatalogProductRow): string {
  switch (row.category) {
    case "sealed":
      return row.type_name;
    case "accessory":
      return ACCESSORY_RARITY;
    default:
      return row.card_rarity ?? "";
  }
}

/**
 * @param today Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD): set phát hành sau ngày này là hàng pre-order.
 * @returns null nếu sản phẩm thuộc game app chưa biết (games.slug không có trong shared/src/constants/games.ts):
 * UI cần nhãn, màu của game nên bỏ qua sản phẩm đó cho tới khi thêm game vào constants.
 */
export function toCard(row: CatalogProductRow, today: string): Card | null {
  // Phụ kiện dùng chung mọi game không có set -> game null.
  const game = row.game_slug;
  if (game !== null && !isGameCode(game)) return null;

  // Phụ kiện: "set" là nhóm phụ kiện (mã quyết định hình vẽ tạm, tên hiện ở thông số).
  const isAccessory = row.category === "accessory";
  const releaseDate = row.release_date;

  return {
    id: row.id,
    game,
    productType: row.category,
    name: row.name,
    setCode: (isAccessory ? row.type_code : row.set_code) ?? "",
    setName: (isAccessory ? row.type_name : row.set_name) ?? "",
    number: row.card_number ?? "",
    rarity: rarityOf(row),
    language: row.language,
    finish: row.finish,
    firstEdition: row.first_edition,
    printGroup: row.print_group,
    imageUrl: row.image_url ?? row.card_image_url,
    art: { from: row.art_from, to: row.art_to },
    // CHECK trong schema bảo đảm 3 cột chấm điểm cùng có hoặc cùng NULL.
    grade: row.grading_company
      ? { company: row.grading_company, score: row.grade_score ?? "", certNumber: row.cert_number ?? "" }
      : null,
    preorderReleaseDate: releaseDate !== null && releaseDate > today ? releaseDate : null,
    priceHistory: toPriceHistory(row.price_history, today),
    listings: toListings(row.listings),
    createdAt: row.created_at,
  };
}
