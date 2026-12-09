import Link from 'next/link'
import { cn } from '@/lib/cn'

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-ink pb-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </div>
  )
}

export function Stat({
  label,
  value,
  hint,
  href,
}: {
  label: string
  value: string
  hint?: string
  href?: string
}) {
  const body = (
    <>
      <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  )
  return href ? (
    <Link href={href} className="block border border-ink bg-white p-4 hover:bg-paper">
      {body}
    </Link>
  ) : (
    <div className="border border-ink bg-white p-4">{body}</div>
  )
}

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-x-auto border border-ink bg-white', className)}>
      <table className="w-full text-left text-sm [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2 [&_th]:font-mono [&_th]:text-[11px] [&_th]:font-normal [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-muted [&_thead]:border-b [&_thead]:border-ink [&_tbody_tr]:border-b [&_tbody_tr]:border-grid [&_tbody_tr:last-child]:border-0">
        {children}
      </table>
    </div>
  )
}

export function Tabs({
  items,
}: {
  items: { href: string; label: string; active: boolean; count?: number }[]
}) {
  return (
    <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto border-b border-grid">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={cn(
            '-mb-px shrink-0 border-b-2 px-3 py-2 text-sm',
            t.active
              ? 'border-accent font-semibold'
              : 'border-transparent text-muted hover:text-ink',
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1 font-mono text-xs">({t.count})</span>}
        </Link>
      ))}
    </div>
  )
}

export function Pager({
  page,
  hasNext,
  href,
}: {
  page: number
  hasNext: boolean
  href: (page: number) => string
}) {
  if (page === 1 && !hasNext) return null
  return (
    <div className="mt-4 flex items-center gap-2 text-sm">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          className="border border-ink px-3 py-1 hover:bg-ink hover:text-white"
        >
          ← Trước
        </Link>
      )}
      <span className="font-mono text-xs text-muted">Trang {page}</span>
      {hasNext && (
        <Link
          href={href(page + 1)}
          className="border border-ink px-3 py-1 hover:bg-ink hover:text-white"
        >
          Sau →
        </Link>
      )}
    </div>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="border border-dashed border-ink bg-white p-6 text-center text-sm text-muted">
      {children}
    </p>
  )
}
