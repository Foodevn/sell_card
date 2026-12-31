import type { InventoryType } from "@shared/constants/admin-products";
import type { CardCondition } from "@shared/constants/card-conditions";
import type { GameCode } from "@shared/constants/games";
import type { ProductType } from "@shared/constants/products";

import type { Card } from "./card.model";

// Sản phẩm nhìn từ phía quản trị: gồm cả hàng đang ẩn, số tồn chính xác và số đang giữ cho đơn chờ xác nhận.
// Phần mô tả lá bài dùng chung tên trường với Card để vẽ được bằng client/src/components/card/card-art.tsx.

export interface AdminListing {
  id: string;
  condition: CardCondition | null;
  priceVnd: number;
  stock: number;
  reserved: number;
  isActive: boolean;
}

export interface AdminProduct
  extends Pick<
    Card,
    | "id"
    | "game"
    | "productType"
    | "name"
    | "setCode"
    | "setName"
    | "number"
    | "rarity"
    | "language"
    | "finish"
    | "firstEdition"
    | "imageUrl"
    | "art"
    | "grade"
    | "createdAt"
  > {
  /** product_types.code: SINGLE, BOOSTER_BOX, SLV... */
  typeCode: string;
  typeName: string;
  setId: number | null;
  isActive: boolean;
  listings: AdminListing[];
}

export interface InventoryChange {
  id: number;
  condition: CardCondition | null;
  type: InventoryType;
  quantity: number;
  unitCostVnd: number | null;
  note: string | null;
  createdAt: Date;
}

/** Danh sách chọn trong form sản phẩm. */
export interface ProductTypeOption {
  code: string;
  name: string;
  category: ProductType;
}

export interface CardSetOption {
  id: number;
  game: GameCode;
  code: string;
  name: string;
  /** YYYY-MM-DD */
  releaseDate: string | null;
}
