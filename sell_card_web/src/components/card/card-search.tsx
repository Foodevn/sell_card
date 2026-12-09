"use client";

import { useState } from "react";

import { CardList } from "@/components/card/card-list";
import { useCardSearch } from "@/hooks/use-card-search";

// Client Component: có state và tương tác, lấy dữ liệu qua hook (gọi API), không gọi service.
export function CardSearch() {
  const [query, setQuery] = useState("");
  const { cards, loading, error } = useCardSearch(query);

  function renderResult() {
    if (!query.trim()) return null;
    if (loading) return <p className="text-sm text-zinc-500">Đang tìm...</p>;
    if (error) return <p role="alert" className="text-sm text-red-600">{error}</p>;
    return <CardList cards={cards} emptyMessage="Không tìm thấy thẻ phù hợp." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm theo tên thẻ, ví dụ: pikachu"
        aria-label="Tìm thẻ"
        className="w-full max-w-md rounded-md border border-black/15 bg-transparent px-3 py-2 dark:border-white/20"
      />
      {renderResult()}
    </div>
  );
}
