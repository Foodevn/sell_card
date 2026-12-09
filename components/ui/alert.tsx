import { cn } from '@/lib/cn'

export function Alert({
  tone = 'info',
  children,
  className,
}: {
  tone?: 'info' | 'ok' | 'error' | 'warn'
  children: React.ReactNode
  className?: string
}) {
  const tones = {
    info: 'border-ink/20 bg-paper',
    ok: 'border-ok/40 bg-ok/5 text-ok',
    error: 'border-danger/40 bg-danger/5 text-danger',
    warn: 'border-preorder/40 bg-preorder/10 text-ink',
  }
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('border px-4 py-3 text-sm', tones[tone], className)}
    >
      {children}
    </div>
  )
}
