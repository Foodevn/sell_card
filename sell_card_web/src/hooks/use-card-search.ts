import { useEffect, useState } from "react";

import { API_ROUTES } from "@/constants/routes";
import type { CardSummaryDto } from "@/models/dto/card.dto";

import { useDebounce } from "./use-debounce";

interface SearchResult {
  query: string;
  cards: CardSummaryDto[];
  failed: boolean;
}

const SUGGESTION_LIMIT = 5;

/** Gợi ý khi gõ tìm kiếm, qua GET /api/cards?q=...&limit=5 (dùng trong Client Component). */
export function useCardSearch(query: string) {
  const keyword = useDebounce(query.trim(), 250);
  const [result, setResult] = useState<SearchResult>({ query: "", cards: [], failed: false });

  useEffect(() => {
    if (keyword.length < 2) return;

    const controller = new AbortController();
    const url = `${API_ROUTES.cards}?q=${encodeURIComponent(keyword)}&limit=${SUGGESTION_LIMIT}`;
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<{ data: CardSummaryDto[] }>;
      })
      .then((body) => setResult({ query: keyword, cards: body.data, failed: false }))
      .catch(() => {
        if (controller.signal.aborted) return;
        setResult({ query: keyword, cards: [], failed: true });
      });

    return () => controller.abort();
  }, [keyword]);

  if (keyword.length < 2) return { keyword, cards: [], loading: false, failed: false };

  // Kết quả đang hiển thị thuộc từ khoá cũ => đang chờ kết quả mới.
  const loading = result.query !== keyword;
  return {
    keyword,
    cards: loading ? [] : result.cards,
    loading,
    failed: !loading && result.failed,
  };
}
