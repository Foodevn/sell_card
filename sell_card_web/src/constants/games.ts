// Các game thẻ bài shop đang bán.
export const GAME_CODES = ["pokemon", "one-piece", "yugioh", "mtg"] as const;

export type GameCode = (typeof GAME_CODES)[number];

export const GAME_LABELS: Record<GameCode, string> = {
  pokemon: "Pokémon",
  "one-piece": "One Piece",
  yugioh: "Yu-Gi-Oh!",
  mtg: "Magic: The Gathering",
};

export function isGameCode(value: string): value is GameCode {
  return (GAME_CODES as readonly string[]).includes(value);
}
