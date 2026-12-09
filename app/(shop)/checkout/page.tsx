import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { getSessionUser } from '@/lib/auth'
import { getCart } from '@/lib/cart'
import { TURNSTILE_SITE_KEY } from '@/lib/env'
import { formatVND } from '@/lib/format'
import { vnpayConfigured } from '@/lib/payments/vnpay'
import { vietqrConfigured } from '@/lib/payments/vietqr'
import { ghnConfigured } from '@/lib/shipping/ghn'
import { createClient } from '@/lib/supabase/server'
import type { PaymentMethod } from '@/lib/types'
import { CartLines } from '@/components/cart/cart-lines'
import { HoldTimer } from '@/components/cart/hold-timer'
import { CheckoutForm } from '@/components/checkout/checkout-form'
import { buttonClass } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Thanh toán', robots: { index: false } }

async function Checkout() {
  const supabase = await createClient()
  const [cart, user] = await Promise.all([getCart(), getSessionUser(supabase)])
  if (cart.lines.length === 0) {
    return (
      <div className="border border-dashed border-ink/30 px-6 py-16 text-center">
        <p className="text-lg font-semibold">Giỏ hàng trống hoặc đã hết thời gian giữ hàng</p>
        <Link href="/" className={`${buttonClass('primary')} mt-6`}>
          Tiếp tục mua sắm
        </Link>
      </div>
    )
  }
  const member = user && !user.isAnonymous
  const { data: addresses } = member
    ? await supabase.from('addresses').select('*').order('is_default', { ascending: false })
    : { data: [] }

  const methods: PaymentMethod[] = ['cod']
  if (vietqrConfigured()) methods.push('vietqr')
  if (vnpayConfigured()) methods.push('vnpay')

  return (
    <>
      {cart.expiresAt && (
        <p className="mb-6 flex flex-wrap items-center gap-2 border border-ink bg-white px-4 py-3 text-sm">
          Hàng được giữ thêm <HoldTimer expiresAt={cart.expiresAt} className="font-bold" />
        </p>
      )}
      <CheckoutForm
        subtotal={cart.subtotal}
        methods={methods}
        ghn={ghnConfigured()}
        addresses={addresses ?? []}
        email={user?.email ?? null}
        isMember={Boolean(member)}
        turnstileSiteKey={TURNSTILE_SITE_KEY}
      />
      <details className="mt-8 border-t border-ink pt-4">
        <summary className="cursor-pointer font-semibold">
          {cart.count} sản phẩm · {formatVND(cart.subtotal)}
        </summary>
        <div className="mt-4">
          <CartLines lines={cart.lines} editable={false} />
        </div>
      </details>
    </>
  )
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8">
      <h1 className="mb-6 border-b border-ink pb-3 text-2xl font-bold md:text-3xl">Thanh toán</h1>
      <Suspense fallback={<div className="h-96 animate-pulse bg-paper" aria-busy="true" />}>
        <Checkout />
      </Suspense>
    </div>
  )
}
