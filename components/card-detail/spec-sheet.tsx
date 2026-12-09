/** Bảng thông số kiểu phiếu kỹ thuật. */
export function SpecSheet({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(110px,40%)_1fr] border-t border-ink text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="border-b border-grid py-2 pr-3 font-mono text-[11px] uppercase tracking-wide text-muted">
            {k}
          </dt>
          <dd className="border-b border-grid py-2">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function DetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải"
      className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div className="aspect-[5/7] animate-pulse bg-paper" />
      <div className="space-y-3">
        <div className="h-4 w-1/3 animate-pulse bg-paper" />
        <div className="h-8 w-2/3 animate-pulse bg-paper" />
        <div className="h-40 animate-pulse bg-paper" />
      </div>
    </div>
  )
}
