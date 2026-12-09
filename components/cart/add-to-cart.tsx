'use client'

import { useTransition } from 'react'
import { addGradedToCart, addToCart } from '@/lib/actions/cart'
import { Button, type ButtonProps } from '@/components/ui/button'
import { useUi } from '@/stores/ui'

export function AddToCartButton({
  listingId,
  gradedItemId,
  disabled,
  label = 'Thêm vào giỏ',
  ...props
}: { listingId?: string; gradedItemId?: string; label?: string } & Omit<ButtonProps, 'onClick'>) {
  const [pending, start] = useTransition()
  const toast = useUi((s) => s.toast)

  return (
    <Button
      {...props}
      disabled={disabled || pending}
      aria-busy={pending}
      onClick={() =>
        start(async () => {
          const res = gradedItemId
            ? await addGradedToCart(gradedItemId)
            : await addToCart(listingId!, 1)
          if (res) toast(res.message ?? '', res.ok ? 'ok' : 'error')
        })
      }
    >
      {pending ? 'Đang giữ hàng…' : label}
    </Button>
  )
}
