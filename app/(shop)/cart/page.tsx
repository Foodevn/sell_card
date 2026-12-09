import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { getCart } from '@/lib/cart'
import { formatVND } from '@/lib/format'
import { CartLines } from '@/components/cart/cart-lines'
import { HoldTimer } from '@/components/cart/hold-timer'
import { buttonClass } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Giỏ hàng', robots: { index: false } }

async function CartView() {
  const cart = await getCart()
  if (cart.lines.length === 0) {
    return (
      <div className="border border-dashed border-ink/30 px-6 py-16 text-center">
        <p className="text-lg font-semibold">Giỏ hàng trống</p>
        <p className="mt-2 text-sm text-muted">
          Hàng trong giỏ được giữ 15 phút; hết giờ sẽ tự trả về kho.
        </p>
        <Link href="/" className={`${buttonClass('primary')} mt-6`}>
          Tiếp tục mua sắm
        </Link>
      </div>
    )
  }
  const blocked = cart.lines.some((l) => !l.available)
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        {cart.expiresAt && (
          <p className="mb-4 flex flex-wrap items-center gap-2 border border-ink bg-white px-4 py-3 text-sm">
            Hàng đang được giữ cho bạn trong{' '}
            <HoldTimer expiresAt={cart.expiresAt} className="font-bold" />
            <span className="text-muted">— thanh toán trước khi hết giờ để không mất hàng.</span>
          </p>
        )}
        <CartLines lines={cart.lines} />
      </div>
      <aside className="h-fit border border-ink bg-white p-5 lg:sticky lg:top-32">
        <p className="font-mono text-xs uppercase tracking-wider text-muted">Tóm tắt</p>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Tạm tính ({cart.count} món)</dt>
            <dd className="font-semibold">{formatVND(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-muted">
            <dt>Phí vận chuyển</dt>
            <dd>Tính ở bước sau</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-end justify-between border-t border-ink pt-4">
          <span className="font-semibold">Tổng</span>
          <span className="text-2xl font-bold">{formatVND(cart.subtotal)}</span>
        </div>
        {blocked ? (
          <p className="mt-4 text-sm text-danger">Xóa sản phẩm không còn bán để tiếp tục.</p>
        ) : (
          <Link href="/checkout" className={`${buttonClass('primary', 'lg')} mt-4 w-full`}>
            Thanh toán
          </Link>
        )}
        <p className="mt-3 text-xs text-muted">
          Đóng gói bảo vệ: sleeve + toploader + hộp cứng cho mọi đơn.
        </p>
      </aside>
    </div>
  )
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8">
      <h1 className="mb-6 border-b border-ink pb-3 text-2xl font-bold md:text-3xl">Giỏ hàng</h1>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" aria-busy="true" />}>
        <CartView />
      </Suspense>
    </div>
  )
}
