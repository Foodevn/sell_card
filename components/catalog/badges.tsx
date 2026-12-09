import { cn } from '@/lib/cn'
import type { Condition } from '@/lib/types'

const CONDITION_TONE: Record<Condition, string> = {
  NM: 'bg-ok/10 text-ok border-ok/30',
  LP: 'bg-sky-600/10 text-sky-700 border-sky-700/30',
  MP: 'bg-amber-500/10 text-amber-700 border-amber-700/30',
  HP: 'bg-orange-600/10 text-orange-700 border-orange-700/30',
  DMG: 'bg-danger/10 text-danger border-danger/30',
}

export function ConditionBadge({
  condition,
  className,
}: {
  condition: Condition
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-block border px-1.5 py-px font-mono text-[10px] font-semibold',
        CONDITION_TONE[condition],
        className,
      )}
    >
      {condition}
    </span>
  )
}

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block border border-ink/20 bg-paper px-1.5 py-px font-mono text-[10px] uppercase',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Xanh lá còn hàng, đỏ hết hàng, cam pre-order / đang có người giữ. */
export function StockBadge({
  available,
  reserved = false,
}: {
  available: number
  reserved?: boolean
}) {
  if (reserved)
    return (
      <span className="font-mono text-[11px] font-semibold text-preorder">● Đang có người giữ</span>
    )
  if (available <= 0)
    return <span className="font-mono text-[11px] font-semibold text-danger">● Hết hàng</span>
  return (
    <span className="font-mono text-[11px] font-semibold text-ok">
      ● {available <= 3 ? `Còn ${available}` : 'Còn hàng'}
    </span>
  )
}

export function GameDot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-2 shrink-0', className)}
      style={{ background: color }}
    />
  )
}
