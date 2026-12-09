'use client'

import { useActionState, useEffect } from 'react'
import { addToCartForm } from '@/lib/actions/cart'
import { Button, type ButtonProps } from '@/components/ui/button'
import { useUi } from '@/stores/ui'

/**
 * Nút thêm vào giỏ dạng form: React 19 giữ lại lần bấm trước khi hydrate và chạy sau đó,
 * nên trên máy chậm khách không bị "bấm mà không ăn".
 */
export function AddToCartButton({
  listingId,
  gradedItemId,
  disabled,
  label = 'Thêm vào giỏ',
  className,
  ...props
}: { listingId?: string; gradedItemId?: string; label?: string } & Omit<
  ButtonProps,
  'onClick' | 'type'
>) {
  const [state, action, pending] = useActionState(addToCartForm, null)
  const toast = useUi((s) => s.toast)

  // Báo kết quả qua toast (store bên ngoài React) mỗi khi action trả về kết quả mới.
  useEffect(() => {
    if (state) toast(state.message ?? '', state.ok ? 'ok' : 'error')
  }, [state, toast])

  return (
    <form action={action} className={className}>
      {gradedItemId ? (
        <input type="hidden" name="graded_item_id" value={gradedItemId} />
      ) : (
        <input type="hidden" name="listing_id" value={listingId} />
      )}
      <Button
        {...props}
        type="submit"
        className="w-full"
        disabled={disabled || pending}
        aria-busy={pending}
      >
        {pending ? 'Đang giữ hàng…' : label}
      </Button>
    </form>
  )
}
