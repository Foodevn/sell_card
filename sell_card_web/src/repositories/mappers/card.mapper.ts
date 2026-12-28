import { CARD_CONDITIONS } from "@/constants/card-conditions";
import { isGameCode } from "@/constants/games";
import type { Card, Listing, PricePoint } from "@/models/card.model";

import type { CatalogProductRow } from "../card.repository";

// Mapper: một dòng products đọc từ Supabase (kèm product_types, card_sets + games, cards, listings,
// price_history lồng bên trong) -> model `Card` của app, cùng dạng dữ liệu mẫu cũ (nay nằm trong sql/seed.sql).
// Hàm thuần: không gọi database, không đọc giờ hệ thống. "Hôm nay" do repository truyền vào,
// để dữ liệu thô cache lâu được mà trạng thái pre-order vẫn đổi đúng ngày.

/** Ô "Độ hiếm" của phụ kiện. */
const ACCESSORY_RARITY = "Phụ kiện";

type ListingRow = CatalogProductRow["listings"][number];
type PriceHistoryRow = CatalogProductRow["price_history"][number];

/** Thứ tự listing: không có tình trạng (seal, slab, phụ kiện) trước, sau đó NM, LP, MP, HP, DMG. */
function conditionRank(condition: ListingRow["condition"]): number {
  return condition === null ? -1 : CARD_CONDITIONS.indexOf(condition);
}

function toListings(rows: ListingRow[]): Listing[] {
  return [...rows]
    .sort((a, b) => conditionRank(a.condition) - conditionRank(b.condition))
    .map((row) => ({
      id: row.id,
      condition: row.condition,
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
  switch (row.product_types.category) {
    case "sealed":
      return row.product_types.name;
    case "accessory":
      return ACCESSORY_RARITY;
    default:
      return row.cards?.rarity ?? "";
  }
}

/**
 * @param today Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD): set phát hành sau ngày này là hàng pre-order.
 * @returns null nếu sản phẩm thuộc game app chưa biết (games.slug không có trong constants/games.ts):
 * UI cần nhãn, màu của game nên bỏ qua sản phẩm đó cho tới khi thêm game vào constants.
 */
export function toCard(row: CatalogProductRow, today: string): Card | null {
  const type = row.product_types;
  const set = row.card_sets;

  // Phụ kiện dùng chung mọi game không có set -> game null.
  const game = set?.games.slug ?? null;
  if (game !== null && !isGameCode(game)) return null;

  // Phụ kiện: "set" là nhóm phụ kiện (mã quyết định hình vẽ tạm, tên hiện ở thông số).
  const isAccessory = type.category === "accessory";
  const releaseDate = set?.release_date ?? null;

  return {
    id: row.id,
    game,
    productType: type.category,
    name: row.name,
    setCode: (isAccessory ? type.code : set?.code) ?? "",
    setName: (isAccessory ? type.name : set?.name) ?? "",
    number: row.cards?.card_number ?? "",
    rarity: rarityOf(row),
    language: row.language,
    finish: row.finish,
    firstEdition: row.first_edition,
    printGroup: row.print_group,
    imageUrl: row.image_url ?? row.cards?.image_url ?? null,
    art: { from: row.art_from, to: row.art_to },
    // CHECK trong schema bảo đảm 3 cột chấm điểm cùng có hoặc cùng NULL.
    grade: row.grading_company
      ? { company: row.grading_company, score: row.grade_score ?? "", certNumber: row.cert_number ?? "" }
      : null,
    preorderReleaseDate: releaseDate !== null && releaseDate > today ? releaseDate : null,
    priceHistory: toPriceHistory(row.price_history, today),
    listings: toListings(row.listings),
    createdAt: new Date(row.created_at),
  };
}
