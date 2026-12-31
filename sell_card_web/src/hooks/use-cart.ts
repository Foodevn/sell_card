import { useCallback, useSyncExternalStore } from "react";

import type { CardCondition } from "@/constants/card-conditions";
import type { CardArtSource } from "@/components/card/card-art";

// Giỏ hàng phía trình duyệt, lưu trong localStorage (đồng bộ giữa các tab).
// Giá trong giỏ chỉ để hiển thị: khi đặt hàng, server phải tính lại giá và trừ kho bằng hàm Postgres
// (docs/spec.md, "Chống bán vượt tồn kho").

export interface CartLine {
  listingId: string;
  cardId: string;
  name: string;
  condition: CardCondition | null;
  /** Ví dụ "PSA 10" với thẻ đã chấm điểm. */
  gradeLabel: string | null;
  preorderReleaseDate: string | null;
  priceVnd: number;
  quantity: number;
  /** Thông tin để vẽ ảnh và ghi dòng thông số (lib/card.ts, cardSpecLine). */
  art: CardArtSource;
}

/** Giới hạn số lượng mỗi dòng (chống gom hàng khi mở bán set hot). */
export const MAX_QUANTITY_PER_LINE = 4;

const STORAGE_KEY = "card-vault.cart.v1";
const EMPTY: CartLine[] = [];

let cache: CartLine[] | null = null;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(lines: CartLine[]) {
  cache = lines;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Hết dung lượng hoặc chế độ ẩn danh: vẫn giữ giỏ trong bộ nhớ của tab này.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const clamp = (quantity: number) => Math.max(1, Math.min(MAX_QUANTITY_PER_LINE, Math.floor(quantity)));

export function useCart() {
  // Server chưa biết giỏ hàng: trả về giỏ rỗng, trình duyệt cập nhật sau khi hydrate.
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);

  const add = useCallback((line: Omit<CartLine, "quantity">, quantity = 1) => {
    const current = read();
    const existing = current.find((item) => item.listingId === line.listingId);
    write(
      existing
        ? // Thêm lại sản phẩm đã có: cộng số lượng và lấy thông tin mới nhất (giá có thể đã đổi).
          current.map((item) =>
            item.listingId === line.listingId ? { ...line, quantity: clamp(item.quantity + quantity) } : item,
          )
        : [...current, { ...line, quantity: clamp(quantity) }],
    );
  }, []);

  /**
   * Cập nhật giá theo server (giỏ đã cũ, hoặc đặt hàng bị từ chối vì giá đã đổi). Dòng không có trong `prices` giữ nguyên.
   * Trả về giá cũ của những dòng vừa đổi giá, theo listingId.
   */
  const updatePrices = useCallback((prices: Record<string, number>): Record<string, number> => {
    const changed = read().filter((item) => item.listingId in prices && prices[item.listingId] !== item.priceVnd);
    if (changed.length > 0) {
      write(read().map((item) => (item.listingId in prices ? { ...item, priceVnd: prices[item.listingId] } : item)));
    }
    return Object.fromEntries(changed.map((item) => [item.listingId, item.priceVnd]));
  }, []);

  const setQuantity = useCallback((listingId: string, quantity: number) => {
    write(read().map((item) => (item.listingId === listingId ? { ...item, quantity: clamp(quantity) } : item)));
  }, []);

  const remove = useCallback((listingId: string) => {
    write(read().filter((item) => item.listingId !== listingId));
  }, []);

  const clear = useCallback(() => write([]), []);

  const count = lines.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalVnd = lines.reduce((sum, item) => sum + item.priceVnd * item.quantity, 0);

  return { lines, count, subtotalVnd, add, updatePrices, setQuantity, remove, clear };
}
