import type { CardCondition } from "@/constants/card-conditions";
import type { GameCode } from "@/constants/games";

// Model: dữ liệu đúng như lưu trong database (repository trả về kiểu này).
// Có thể chứa trường nội bộ không được gửi ra client, ví dụ số lượng tồn kho chính xác.
export interface Card {
  id: string;
  game: GameCode;
  setCode: string;
  number: string;
  name: string;
  condition: CardCondition;
  priceVnd: number;
  stock: number;
  createdAt: Date;
}
