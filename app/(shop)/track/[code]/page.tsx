import type { Metadata } from 'next'
import { Suspense } from 'react'
import { paramOne } from '@/lib/search-params'
import { trackOrder } from '@/lib/track'
import { TrackForm } from '@/components/account/track-form'
import { OrderSummary } from '@/components/checkout/order-summary'
import { Alert } from '@/components/ui/alert'

export const metadata: Metadata = { title: 'Theo dõi đơn hàng', robots: { index: false } }

async function Lookup({ params, searchParams }: PageProps<'/track/[code]'>) {
  const [{ code }, sp] = await Promise.all([params, searchParams])
  const phone = paramOne(sp.phone)
  const { order, limited } = await trackOrder(decodeURIComponent(code), phone)
  if (order)
    return (
      <div className="border border-ink bg-white p-5">
        <OrderSummary order={order} />
      </div>
    )
  return (
    <>
      {limited && (
        <Alert tone="warn" className="mb-4">
          Bạn tra cứu quá nhiều lần, thử lại sau ít phút.
        </Alert>
      )}
      {phone && !limited && (
        <Alert tone="error" className="mb-4">
          Số điện thoại không khớp với đơn này.
        </Alert>
      )}
      <p className="mb-4 text-sm text-muted">Nhập số điện thoại nhận hàng để xem đơn.</p>
      <TrackForm code={decodeURIComponent(code)} />
    </>
  )
}

export default function TrackCodePage(props: PageProps<'/track/[code]'>) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="font-display text-sm uppercase text-muted">Order tracking</p>
      <h1 className="mb-6 mt-1 text-2xl font-bold">Theo dõi đơn hàng</h1>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <Lookup {...props} />
      </Suspense>
    </div>
  )
}
