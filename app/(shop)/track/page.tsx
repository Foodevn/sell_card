import type { Metadata } from 'next'
import { Suspense } from 'react'
import { paramOne } from '@/lib/search-params'
import { trackOrder } from '@/lib/track'
import { TrackForm } from '@/components/account/track-form'
import { OrderSummary } from '@/components/checkout/order-summary'
import { Alert } from '@/components/ui/alert'

export const metadata: Metadata = { title: 'Tra cứu đơn hàng' }

async function Lookup({ searchParams }: PageProps<'/track'>) {
  const sp = await searchParams
  const code = paramOne(sp.code) ?? ''
  const phone = paramOne(sp.phone) ?? ''
  const result = code && phone ? await trackOrder(code, phone) : null
  return (
    <>
      <TrackForm code={code} phone={phone} />
      {result?.limited && (
        <Alert tone="warn" className="mt-4">
          Bạn tra cứu quá nhiều lần, thử lại sau ít phút.
        </Alert>
      )}
      {result && !result.limited && !result.order && (
        <Alert tone="error" className="mt-4">
          Không tìm thấy đơn. Kiểm tra lại mã đơn và số điện thoại nhận hàng.
        </Alert>
      )}
      {result?.order && (
        <div className="mt-6 border border-ink bg-white p-5">
          <OrderSummary order={result.order} />
        </div>
      )}
    </>
  )
}

export default function TrackPage(props: PageProps<'/track'>) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="font-display text-sm uppercase text-muted">Order tracking</p>
      <h1 className="mb-6 mt-1 text-2xl font-bold">Tra cứu đơn hàng</h1>
      <Suspense fallback={<div className="h-28 animate-pulse bg-paper" />}>
        <Lookup {...props} />
      </Suspense>
    </div>
  )
}
