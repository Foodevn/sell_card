// Các game thẻ bài shop đang bán.
export const GAME_CODES = ["pokemon", "one-piece", "yugioh", "mtg"] as const;

export type GameCode = (typeof GAME_CODES)[number];

export const GAME_LABELS: Record<GameCode, string> = {
  pokemon: "Pokémon",
  "one-piece": "One Piece",
  yugioh: "Yu-Gi-Oh!",
  mtg: "Magic: The Gathering",
};

/** Tên ngắn dùng ở chỗ hẹp (dải game, nhãn trên thẻ). */
export const GAME_SHORT_LABELS: Record<GameCode, string> = {
  pokemon: "Pokémon",
  "one-piece": "One Piece",
  yugioh: "Yu-Gi-Oh!",
  mtg: "Magic",
};

/** Màu nhận diện nhỏ của từng game (chấm màu cạnh tên game). */
export const GAME_COLORS: Record<GameCode, string> = {
  pokemon: "#E8B400",
  "one-piece": "#C8312B",
  yugioh: "#6B46C1",
  mtg: "#2F6B3F",
};

export function isGameCode(value: string): value is GameCode {
  return (GAME_CODES as readonly string[]).includes(value);
}
