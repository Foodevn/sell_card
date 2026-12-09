'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/cn'

/** Đồng hồ giữ hàng trong giỏ. Hết giờ thì tải lại để thấy giỏ mới. */
export function HoldTimer({ expiresAt, className }: { expiresAt: string; className?: string }) {
  const router = useRouter()
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    const end = new Date(expiresAt).getTime()
    const tick = () => {
      const ms = Math.max(0, end - Date.now())
      setLeft(ms)
      if (ms === 0) router.refresh()
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [expiresAt, router])

  if (left === null) return null
  const m = Math.floor(left / 60000)
  const s = Math.floor((left % 60000) / 1000)
  return (
    <span
      className={cn('font-mono tabular-nums', left < 120_000 && 'text-danger', className)}
      role="timer"
    >
      {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </span>
  )
}
