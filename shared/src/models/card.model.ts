import type { CardCondition } from "@shared/constants/card-conditions";
import type { GameCode } from "@shared/constants/games";
import type {
  CardFinish,
  CardLanguage,
  GradingCompany,
  ProductType,
} from "@shared/constants/products";

// Model: dữ liệu đúng như lưu trong database (repository trả về kiểu này).
// Có thể chứa trường nội bộ không được gửi ra client, ví dụ số lượng tồn kho chính xác.
// Theo docs/spec.md: games -> sets -> cards (thông tin chung) và listings (từng phiên bản bán được).

/** Một phiên bản có thể bán của sản phẩm: mỗi tình trạng có giá và tồn kho riêng. */
export interface Listing {
  id: string;
  /** null với hàng nguyên seal, phụ kiện và thẻ đã chấm điểm (tình trạng nằm ở `grade`). */
  condition: CardCondition | null;
  priceVnd: number;
  stock: number;
}

export interface Grade {
  company: GradingCompany;
  score: string;
  certNumber: string;
}

/** Màu tạm để vẽ mặt thẻ khi chưa có ảnh chụp thật. */
export interface CardArtPalette {
  from: string;
  to: string;
}

export interface PricePoint {
  /** Tháng, dạng YYYY-MM. */
  month: string;
  priceVnd: number;
}

export interface Card {
  id: string;
  /** null với phụ kiện dùng chung cho mọi game. */
  game: GameCode | null;
  productType: ProductType;
  name: string;
  setCode: string;
  setName: string;
  /** Số thứ tự trong set; rỗng với hàng seal và phụ kiện. */
  number: string;
  rarity: string;
  language: CardLanguage;
  finish: CardFinish;
  firstEdition: boolean;
  /** Các bản in khác nhau của cùng một lá dùng chung giá trị này. */
  printGroup: string;
  imageUrl: string | null;
  art: CardArtPalette;
  grade: Grade | null;
  /** Ngày phát hành với hàng pre-order (YYYY-MM-DD), null nếu đã bán. */
  preorderReleaseDate: string | null;
  priceHistory: PricePoint[];
  listings: Listing[];
  createdAt: Date;
}
