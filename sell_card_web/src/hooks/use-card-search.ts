import { useEffect, useState } from "react";

import { API_ROUTES } from "@/constants/routes";
import type { CardDto } from "@/models/dto/card.dto";

import { useDebounce } from "./use-debounce";

interface SearchResult {
  query: string;
  cards: CardDto[];
  error: string | null;
}

/** Tìm thẻ theo tên qua GET /api/cards?q=... (dùng trong Client Component). */
export function useCardSearch(query: string) {
  const keyword = useDebounce(query.trim(), 300);
  const [result, setResult] = useState<SearchResult>({ query: "", cards: [], error: null });

  useEffect(() => {
    if (!keyword) return;

    const controller = new AbortController();
    fetch(`${API_ROUTES.cards}?q=${encodeURIComponent(keyword)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<{ data: CardDto[] }>;
      })
      .then((body) => setResult({ query: keyword, cards: body.data, error: null }))
      .catch(() => {
        if (controller.signal.aborted) return;
        setResult({ query: keyword, cards: [], error: "Không tải được kết quả, thử lại sau." });
      });

    return () => controller.abort();
  }, [keyword]);

  if (!keyword) return { cards: [], loading: false, error: null };

  // Kết quả đang hiển thị thuộc từ khoá cũ => đang chờ kết quả mới.
  const loading = result.query !== keyword;
  return {
    cards: loading ? [] : result.cards,
    loading,
    error: loading ? null : result.error,
  };
}
