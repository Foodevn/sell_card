"use client";

import Form from "next/form";
import Link from "next/link";
import { useId, useRef, useState } from "react";

import { useMessages } from "#i18n";
import { CardArt } from "@/components/card/card-art";
import { SearchIcon } from "@/components/ui/icons";
import { CATALOG_PARAMS } from "@/constants/catalog";
import { ROUTES } from "@/constants/routes";
import { useCardSearch } from "@/hooks/use-card-search";
import { cardSpecLine } from "@/lib/card";

// Ô tìm kiếm luôn hiện trên header (docs/spec.md, "Mobile-first").
// Enter -> trang danh mục /cards?q=...; khi gõ thì gợi ý tối đa 5 sản phẩm (bỏ dấu, chịu gõ sai 1 ký tự).
export function HeaderSearch() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const t = useMessages();
  const { keyword, cards, loading, failed } = useCardSearch(value);
  const showPanel = open && keyword.length >= 2;

  return (
    <div
      ref={containerRef}
      className="relative h-full"
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <Form action={ROUTES.cards} role="search" className="flex h-full items-center" onSubmit={() => setOpen(false)}>
        <label htmlFor={`${listId}-input`} className="sr-only">
          {t.header.searchLabel}
        </label>
        <SearchIcon className="pointer-events-none absolute left-4 text-mute" />
        <input
          id={`${listId}-input`}
          type="search"
          name={CATALOG_PARAMS.q}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={t.header.searchPlaceholder}
          className="h-full w-full bg-transparent pr-4 pl-12 text-base placeholder:text-mute focus-visible:-outline-offset-2"
        />
      </Form>

      {showPanel && (
        <div
          id={listId}
          className="absolute inset-x-0 top-full z-40 border border-ink bg-ground shadow-[4px_4px_0_var(--color-ink)] md:-inset-x-px"
        >
          <p aria-live="polite" className="border-b border-rule px-4 py-2 font-mono text-xs text-mute">
            {loading
              ? t.header.searching
              : failed
                ? t.header.searchFailed
                : cards.length === 0
                  ? t.header.noResults(keyword)
                  : t.header.suggestions(keyword)}
          </p>
          {cards.length > 0 && (
            <ul>
              {cards.map((card) => (
                <li key={card.id} className="border-b border-rule last:border-b-0">
                  <Link
                    href={ROUTES.card(card.id)}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-cell focus-visible:-outline-offset-2"
                  >
                    <span className="w-9 flex-none">
                      <CardArt card={card} sizes="36px" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-semibold">{card.name}</span>
                      <span className="truncate font-mono text-xs text-mute">{cardSpecLine(card, t)}</span>
                    </span>
                    <span className="tabular text-sm font-semibold">{t.format.vnd(card.priceVnd)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`${ROUTES.cards}?${CATALOG_PARAMS.q}=${encodeURIComponent(keyword)}`}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center border-t border-rule px-4 font-mono text-sm underline underline-offset-2 hover:bg-cell"
          >
            {t.header.allResults}
          </Link>
        </div>
      )}
    </div>
  );
}
