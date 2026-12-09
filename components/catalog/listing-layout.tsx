import Link from 'next/link'
import { cn } from '@/lib/cn'
import { activeCount, type SearchParams } from '@/lib/search-params'
import { ActiveFilterChips } from './filters'
import { FilterSheet } from './filter-sheet'
import { SortLinks } from './sort-and-paging'

export type Crumb = { href?: string; label: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Đường dẫn"
      className="font-mono text-[11px] uppercase tracking-wide text-muted"
    >
      {items.map((c, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5">/</span>}
          {c.href ? (
            <Link href={c.href} className="hover:text-ink">
              {c.label}
            </Link>
          ) : (
            <span className="text-ink">{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

/** Khung trang danh sách: tiêu đề, bộ lọc (trái / bảng trượt), sắp xếp, chip, lưới. */
export function ListingLayout({
  crumbs,
  title,
  subtitle,
  total,
  pathname,
  sp,
  filters,
  filterKeys,
  sortOptions,
  withRelevance,
  children,
}: {
  crumbs: Crumb[]
  title: string
  subtitle?: React.ReactNode
  total: number
  pathname: string
  sp: SearchParams
  filters: React.ReactNode
  filterKeys: string[]
  sortOptions?: readonly (readonly [string, string])[]
  withRelevance?: boolean
  children: React.ReactNode
}) {
  return (
    <>
      <div className="mb-6 border-b border-ink pb-4">
        <Breadcrumbs items={crumbs} />
        <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
          <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
          <span className="font-mono text-xs text-muted">{total} SẢN PHẨM</span>
        </div>
        {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
      </div>
      <div className="flex gap-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-32">{filters}</div>
        </aside>
        <div className="min-w-0 flex-1">
          <div className={cn('mb-3 flex items-center gap-2')}>
            <FilterSheet count={activeCount(sp, filterKeys)}>{filters}</FilterSheet>
            <div className="min-w-0 flex-1">
              <SortLinks
                pathname={pathname}
                sp={sp}
                options={sortOptions}
                withRelevance={withRelevance}
              />
            </div>
          </div>
          <div className="mb-4">
            <ActiveFilterChips pathname={pathname} sp={sp} />
          </div>
          {children}
        </div>
      </div>
    </>
  )
}

export function ListingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải">
      <div className="mb-6 h-16 animate-pulse border-b border-ink" />
      <div className="grid-cells grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="p-3">
            <div className="aspect-[5/7] animate-pulse bg-paper" />
            <div className="mt-3 h-3 w-2/3 animate-pulse bg-paper" />
            <div className="mt-2 h-4 w-1/2 animate-pulse bg-paper" />
          </div>
        ))}
      </div>
    </div>
  )
}
