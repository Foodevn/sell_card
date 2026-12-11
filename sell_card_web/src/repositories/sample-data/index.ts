import "server-only";

import type { Card } from "@/models/card.model";

import { ACCESSORY_CARDS } from "./accessories";
import { MTG_CARDS } from "./mtg";
import { ONE_PIECE_CARDS } from "./one-piece";
import { POKEMON_CARDS } from "./pokemon";
import { YUGIOH_CARDS } from "./yugioh";

// Dữ liệu mẫu cho repository khi chưa có Supabase. Mỗi game một file; hàm dựng chung ở builders.ts.
// Thứ tự ở đây là thứ tự set trong bộ lọc (theo game).
export const SAMPLE_CARDS: Card[] = [
  ...POKEMON_CARDS,
  ...ONE_PIECE_CARDS,
  ...YUGIOH_CARDS,
  ...MTG_CARDS,
  ...ACCESSORY_CARDS,
];
