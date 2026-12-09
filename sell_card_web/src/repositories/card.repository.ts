import "server-only";

import type { GameCode } from "@/constants/games";
import type { Card } from "@/models/card.model";

// Repository: tầng DUY NHẤT được truy cập database.
// Hiện dùng dữ liệu mẫu trong bộ nhớ; khi có Supabase chỉ cần sửa thân các hàm bên dưới,
// service / controller / UI không phải đổi.
const SAMPLE_CARDS: Card[] = [
  {
    id: "c1",
    game: "pokemon",
    setCode: "SV08",
    number: "238/191",
    name: "Pikachu ex",
    condition: "NM",
    priceVnd: 3_500_000,
    stock: 2,
    createdAt: new Date("2026-12-01"),
  },
  {
    id: "c2",
    game: "one-piece",
    setCode: "OP01",
    number: "OP01-024",
    name: "Monkey.D.Luffy",
    condition: "LP",
    priceVnd: 1_200_000,
    stock: 0,
    createdAt: new Date("2026-12-02"),
  },
  {
    id: "c3",
    game: "yugioh",
    setCode: "LOB",
    number: "LOB-005",
    name: "Dark Magician",
    condition: "MP",
    priceVnd: 850_000,
    stock: 5,
    createdAt: new Date("2026-12-03"),
  },
  {
    id: "c4",
    game: "mtg",
    setCode: "M10",
    number: "146",
    name: "Lightning Bolt",
    condition: "NM",
    priceVnd: 90_000,
    stock: 12,
    createdAt: new Date("2026-12-04"),
  },
];

export interface FindCardsFilter {
  q?: string;
  game?: GameCode;
  limit: number;
}

export const cardRepository = {
  async findMany({ q, game, limit }: FindCardsFilter): Promise<Card[]> {
    const keyword = q?.toLowerCase();
    return SAMPLE_CARDS.filter((card) => !game || card.game === game)
      .filter((card) => !keyword || card.name.toLowerCase().includes(keyword))
      .slice(0, limit);
  },

  async findById(id: string): Promise<Card | null> {
    return SAMPLE_CARDS.find((card) => card.id === id) ?? null;
  },
};
