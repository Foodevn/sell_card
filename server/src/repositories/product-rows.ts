import type { CardCondition } from "@shared/constants/card-conditions";
import { CARD_CONDITIONS } from "@shared/constants/card-conditions";
import type { CardFinish, CardLanguage, GradingCompany, ProductType } from "@shared/constants/products";

import { select } from "../db/pool";

// Đọc sản phẩm kèm loại, set, lá bài và các lựa chọn bán: dùng cho cả danh mục (card.repository.ts)
// lẫn trang quản trị (product.repository.ts).

export interface ListingRow {
  id: string;
  product_id: string;
  card_condition: CardCondition | null;
  price: number;
  stock: number;
  reserved: number;
  is_active: boolean;
}

export interface ProductRow {
  id: string;
  set_id: number | null;
  name: string;
  language: CardLanguage;
  finish: CardFinish;
  first_edition: boolean;
  print_group: string;
  grading_company: GradingCompany | null;
  grade_score: string | null;
  cert_number: string | null;
  image_url: string | null;
  art_from: string;
  art_to: string;
  is_active: boolean;
  created_at: Date;
  type_code: string;
  type_name: string;
  category: ProductType;
  set_code: string | null;
  set_name: string | null;
  release_date: string | null;
  game_slug: string | null;
  card_number: string | null;
  card_rarity: string | null;
  card_image_url: string | null;
}

export type ProductWithListings = ProductRow & { listings: ListingRow[] };

/** Thứ tự listing: không có tình trạng (seal, slab, phụ kiện) trước, sau đó NM, LP, MP, HP, DMG. */
const conditionRank = ({ card_condition }: ListingRow) => (card_condition === null ? -1 : CARD_CONDITIONS.indexOf(card_condition));

/** @param onSaleOnly Chỉ hàng khách mua được: sản phẩm, loại sản phẩm và lựa chọn đều đang bán. */
export async function selectProducts({ id, onSaleOnly = false }: { id?: string; onSaleOnly?: boolean } = {}): Promise<ProductWithListings[]> {
  const where = [id !== undefined && "p.id = ?", onSaleOnly && "p.is_active AND t.is_active"].filter(Boolean).join(" AND ");
  const params = id === undefined ? [] : [id];

  const [products, listings] = await Promise.all([
    select<ProductRow>(
      `SELECT p.id, p.set_id, p.name, p.language, p.finish, p.first_edition, p.print_group,
              p.grading_company, p.grade_score, p.cert_number, p.image_url, p.art_from, p.art_to, p.is_active, p.created_at,
              t.code AS type_code, t.name AS type_name, t.category,
              s.code AS set_code, s.name AS set_name, s.release_date, g.slug AS game_slug,
              c.card_number, c.rarity AS card_rarity, c.image_url AS card_image_url
       FROM products p
       JOIN product_types t  ON t.id = p.type_id
       LEFT JOIN card_sets s ON s.id = p.set_id
       LEFT JOIN games g     ON g.id = s.game_id
       LEFT JOIN cards c     ON c.id = p.card_id
       ${where && `WHERE ${where}`}
       ORDER BY p.created_at DESC, p.id`,
      params,
    ),
    select<ListingRow>(
      `SELECT id, product_id, card_condition, price, stock, reserved, is_active FROM listings
       WHERE TRUE ${id === undefined ? "" : "AND product_id = ?"} ${onSaleOnly ? "AND is_active" : ""}`,
      params,
    ),
  ]);

  const byProduct = Map.groupBy(listings, (listing) => listing.product_id);
  return products.map((product) => ({
    ...product,
    listings: (byProduct.get(product.id) ?? []).sort((a, b) => conditionRank(a) - conditionRank(b)),
  }));
}
