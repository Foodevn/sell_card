'use client'

import { useTransition } from 'react'
import { removeFromCart, setCartQty } from '@/lib/actions/cart'
import { useUi } from '@/stores/ui'

export function CartLineControls({
  holdId,
  qty,
  maxQty,
  graded,
}: {
  holdId: string
  qty: number
  maxQty: number
  graded: boolean
}) {
  const [pending, start] = useTransition()
  const toast = useUi((s) => s.toast)

  const run = (fn: () => Promise<{ ok: boolean; message?: string } | null>) =>
    start(async () => {
      const res = await fn()
      if (res && !res.ok) toast(res.message ?? 'Lỗi', 'error')
    })

  return (
    <div className="flex items-center gap-3" aria-busy={pending}>
      {!graded && (
        <div className="flex h-9 items-center border border-ink">
          <button
            className="size-9 text-lg disabled:text-grid"
            aria-label="Giảm số lượng"
            disabled={pending || qty <= 1}
            onClick={() => run(() => setCartQty(holdId, qty - 1))}
          >
            −
          </button>
          <span className="w-8 text-center font-mono text-sm">{qty}</span>
          <button
            className="size-9 text-lg disabled:text-grid"
            aria-label="Tăng số lượng"
            disabled={pending || qty >= maxQty}
            onClick={() => run(() => setCartQty(holdId, qty + 1))}
          >
            +
          </button>
        </div>
      )}
      <button
        className="text-sm text-muted underline underline-offset-2 hover:text-danger"
        disabled={pending}
        onClick={() => run(() => removeFromCart(holdId))}
      >
        Xóa
      </button>
    </div>
  )
}
