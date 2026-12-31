import { GAME_COLORS, type GameCode } from "@shared/constants/games";

/** Chấm màu nhận diện của game. Chỉ trang trí: luôn đặt cạnh tên game hoặc mã set. */
export function GameDot({ game, className = "" }: { game: GameCode | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-2 flex-none rounded-full ${className}`}
      style={{ background: game ? GAME_COLORS[game] : "var(--color-mute)" }}
    />
  );
}
