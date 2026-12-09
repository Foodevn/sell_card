import type { CardCondition } from "@/constants/card-conditions";
import { isGameCode, type GameCode } from "@/constants/games";
import type { Card } from "@/models/card.model";

// DTO: dữ liệu đi vào (query, body) và đi ra (response) giữa các tầng / client.
// File này không chứa code chỉ chạy trên server, nên client component cũng import type được.

/** Dữ liệu thẻ trả ra cho UI và API: chỉ báo còn hàng hay không, không lộ số tồn kho. */
export interface CardDto {
  id: string;
  game: GameCode;
  setCode: string;
  number: string;
  name: string;
  condition: CardCondition;
  priceVnd: number;
  inStock: boolean;
}

export function toCardDto(card: Card): CardDto {
  return {
    id: card.id,
    game: card.game,
    setCode: card.setCode,
    number: card.number,
    name: card.name,
    condition: card.condition,
    priceVnd: card.priceVnd,
    inStock: card.stock > 0,
  };
}

/** Tham số lọc danh sách thẻ (GET /api/cards?q=&game=&limit=). */
export interface ListCardsQueryDto {
  q?: string;
  game?: GameCode;
  limit: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export type ParseResult<T> = { ok: true; data: T } | { ok: false; error: string };

export function parseListCardsQuery(params: URLSearchParams): ParseResult<ListCardsQueryDto> {
  const q = params.get("q")?.trim() || undefined;

  const game = params.get("game") ?? undefined;
  if (game !== undefined && !isGameCode(game)) {
    return { ok: false, error: `game không hợp lệ: ${game}` };
  }

  const limitParam = params.get("limit");
  const limit = limitParam === null ? DEFAULT_LIMIT : Number(limitParam);
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return { ok: false, error: `limit phải là số nguyên từ 1 đến ${MAX_LIMIT}` };
  }

  return { ok: true, data: { q, game, limit } };
}
