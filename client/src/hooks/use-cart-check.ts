import { useEffect, useState } from "react";

import { API_ROUTES } from "@shared/constants/routes";
import type { CartLineStatusDto } from "@shared/models/dto/order.dto";

import { useCart } from "./use-cart";

export interface CartLineCheck extends CartLineStatusDto {
  /** Giá cũ trong giỏ nếu giá vừa đổi, để báo khách. */
  previousPriceVnd: number | null;
}

/**
 * Hỏi server tình trạng hiện tại của các món trong giỏ (giỏ nằm ở trình duyệt nên có thể đã cũ), cập nhật giá mới
 * vào giỏ. Chỉ để báo sớm: lúc đặt hàng server vẫn kiểm tra lại, nên lỗi mạng ở đây thì bỏ qua.
 */
export function useCartCheck(): ReadonlyMap<string, CartLineCheck> {
  const { lines, updatePrices } = useCart();
  const [checks, setChecks] = useState<ReadonlyMap<string, CartLineCheck>>(new Map());
  const key = JSON.stringify(lines.map((line) => line.listingId).sort());

  useEffect(() => {
    const listingIds = JSON.parse(key) as string[];
    if (listingIds.length === 0) return;

    const controller = new AbortController();
    fetch(API_ROUTES.cartCheck, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingIds }),
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<{ data: CartLineStatusDto[] }>;
      })
      .then(({ data }) => {
        const prices = data.flatMap((item) => (item.priceVnd === null ? [] : [[item.listingId, item.priceVnd] as const]));
        const previous = updatePrices(Object.fromEntries(prices));
        setChecks(
          (current) =>
            new Map(
              data.map((item) => [
                item.listingId,
                {
                  ...item,
                  previousPriceVnd: previous[item.listingId] ?? current.get(item.listingId)?.previousPriceVnd ?? null,
                },
              ]),
            ),
        );
      })
      .catch(() => {});

    return () => controller.abort();
  }, [key, updatePrices]);

  return checks;
}
