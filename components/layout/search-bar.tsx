'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Suggestion } from '@/lib/types'

/** Ô tìm kiếm luôn hiện ở trên, gợi ý khi gõ (debounce 200 ms). */
export function SearchBar({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter()
  const listId = useId()
  const [q, setQ] = useState(defaultValue)
  const [results, setItems] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    const term = q.trim()
    if (term.length < 2) return
    const t = setTimeout(async () => {
      abort.current?.abort()
      abort.current = new AbortController()
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, {
          signal: abort.current.signal,
        })
        if (res.ok) {
          setItems(await res.json())
          setActive(-1)
        }
      } catch {
        // bỏ qua request bị hủy
      }
    }, 200)
    return () => clearTimeout(t)
  }, [q])

  // Gõ ít hơn 2 ký tự thì không gợi ý (kết quả cũ vẫn giữ trong state nhưng không hiện).
  const items = q.trim().length < 2 ? [] : results

  const go = (s: Suggestion) => {
    setOpen(false)
    router.push(s.type === 'card' ? `/card/${s.slug}` : `/product/${s.slug}`)
  }

  return (
    <form
      role="search"
      action="/search"
      className="relative w-full"
      onSubmit={(e) => {
        if (active >= 0 && items[active]) {
          e.preventDefault()
          go(items[active])
        } else {
          setOpen(false)
        }
      }}
    >
      <input
        name="q"
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActive((a) => Math.min(a + 1, items.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((a) => Math.max(a - 1, -1))
          } else if (e.key === 'Escape') setOpen(false)
        }}
        type="search"
        placeholder="Tìm thẻ, set, mã số… (vd. pikachu sv08)"
        aria-label="Tìm kiếm"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        className="h-11 w-full border border-ink bg-white pl-3 pr-12 text-[15px] placeholder:text-muted focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Tìm"
        className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center bg-ink text-white"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
      {open && items.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-40 mt-1 border border-ink bg-white shadow-lg"
        >
          {items.map((s, i) => (
            <li
              key={`${s.type}:${s.slug}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault()
                go(s)
              }}
              className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${i === active ? 'bg-paper' : ''} hover:bg-paper`}
            >
              <span className="truncate font-medium">{s.name}</span>
              <span className="shrink-0 font-mono text-[11px] uppercase text-muted">{s.meta}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}
