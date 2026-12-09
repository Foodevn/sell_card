import { cn } from '@/lib/cn'
import { specLabel } from '@/lib/format'

/** Nhãn monospace kiểu nhãn hãng chấm điểm: SV08 · 238/191 · NM */
export function SpecLabel({
  parts,
  className,
}: {
  parts: (string | null | undefined | false)[]
  className?: string
}) {
  return (
    <span className={cn('font-mono text-[11px] uppercase tracking-wide text-muted', className)}>
      {specLabel(parts)}
    </span>
  )
}

/** Tiêu đề khối: số thứ tự + tên, kiểu phiếu kỹ thuật. */
export function SectionHeading({
  index,
  title,
  action,
  display = false,
}: {
  index?: string
  title: string
  action?: React.ReactNode
  /** Font pixel: chỉ dùng cho tiêu đề tiếng Anh. */
  display?: boolean
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b border-ink pb-2">
      <h2
        className={cn(
          'flex items-baseline gap-3 text-lg font-bold md:text-xl',
          display && 'font-display font-normal uppercase',
        )}
      >
        {index && <span className="font-mono text-xs font-normal text-muted">{index} /</span>}
        {title}
      </h2>
      {action}
    </div>
  )
}
