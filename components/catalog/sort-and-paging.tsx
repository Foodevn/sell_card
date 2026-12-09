import Link from 'next/link'
import { cn } from '@/lib/cn'
import { hrefWith, paramOne, PAGE_SIZE, type SearchParams } from '@/lib/search-params'

const CARD_SORTS = [
  ['newest', 'Mới nhất'],
  ['price_asc', 'Giá tăng dần'],
  ['price_desc', 'Giá giảm dần'],
  ['name', 'Tên A–Z'],
] as const

/** Sắp xếp dạng link (không cần JS). */
export function SortLinks({
  pathname,
  sp,
  options = CARD_SORTS as unknown as readonly (readonly [string, string])[],
  withRelevance = false,
}: {
  pathname: string
  sp: SearchParams
  options?: readonly (readonly [string, string])[]
  withRelevance?: boolean
}) {
  const all = withRelevance ? [['relevance', 'Liên quan nhất'] as const, ...options] : options
  const current = paramOne(sp.sort) ?? all[0][0]
  return (
    <nav aria-label="Sắp xếp" className="no-scrollbar flex gap-1 overflow-x-auto">
      {all.map(([value, label]) => (
        <Link
          key={value}
          href={hrefWith(pathname, sp, { sort: value === all[0][0] ? null : value })}
          scroll={false}
          aria-current={current === value ? 'true' : undefined}
          className={cn(
            'inline-flex h-10 shrink-0 items-center px-3 text-sm',
            current === value ? 'bg-ink text-white' : 'text-muted hover:text-ink',
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}

export function Pagination({
  pathname,
  sp,
  total,
  page,
}: {
  pathname: string
  sp: SearchParams
  total: number
  page: number
}) {
  const pages = Math.ceil(total / PAGE_SIZE)
  if (pages <= 1) return null
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1,
  )
  return (
    <nav aria-label="Phân trang" className="mt-6 flex flex-wrap items-center justify-center gap-1">
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && nums[i - 1] !== n - 1 && <span className="px-1 text-muted">…</span>}
          <Link
            href={hrefWith(pathname, sp, { page: n === 1 ? null : String(n) })}
            aria-current={n === page ? 'page' : undefined}
            className={cn(
              'inline-flex size-10 items-center justify-center border font-mono text-sm',
              n === page ? 'border-ink bg-ink text-white' : 'border-grid bg-white hover:border-ink',
            )}
          >
            {n}
          </Link>
        </span>
      ))}
    </nav>
  )
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-ink/30 px-6 py-16 text-center">
      <p className="font-display text-sm uppercase text-muted">No result</p>
      <p className="mt-2 text-lg font-semibold">{title}</p>
      {children && <div className="mt-3 text-sm text-muted">{children}</div>}
    </div>
  )
}
