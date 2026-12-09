import { cn } from '@/lib/cn'

/** Khung ngắm: 4 dấu góc vuông quanh nội dung (thẻ hiếm, thẻ grade, ảnh lớn). */
export function Crosshair({
  children,
  className,
  color = 'var(--color-ink)',
  size = 14,
  inset = -6,
}: {
  children: React.ReactNode
  className?: string
  color?: string
  size?: number
  inset?: number
}) {
  const corner = 'pointer-events-none absolute'
  const s = { width: size, height: size, borderColor: color }
  return (
    <div className={cn('relative', className)}>
      <span
        aria-hidden
        className={cn(corner, 'border-l-2 border-t-2')}
        style={{ ...s, top: inset, left: inset }}
      />
      <span
        aria-hidden
        className={cn(corner, 'border-r-2 border-t-2')}
        style={{ ...s, top: inset, right: inset }}
      />
      <span
        aria-hidden
        className={cn(corner, 'border-b-2 border-l-2')}
        style={{ ...s, bottom: inset, left: inset }}
      />
      <span
        aria-hidden
        className={cn(corner, 'border-b-2 border-r-2')}
        style={{ ...s, bottom: inset, right: inset }}
      />
      {children}
    </div>
  )
}

/** Ô vuông nhỏ đánh dấu góc khối (trang trí). */
export function CornerMarks({ className }: { className?: string }) {
  const dot = 'absolute size-1.5 bg-ink'
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0', className)}>
      <span className={cn(dot, '-left-[3.5px] -top-[3.5px]')} />
      <span className={cn(dot, '-right-[3.5px] -top-[3.5px]')} />
      <span className={cn(dot, '-bottom-[3.5px] -left-[3.5px]')} />
      <span className={cn(dot, '-bottom-[3.5px] -right-[3.5px]')} />
    </span>
  )
}
