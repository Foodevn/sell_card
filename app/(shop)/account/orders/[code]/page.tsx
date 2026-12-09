import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { formatDate } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import { CancelOrderButton } from '@/components/account/account-forms'
import { OrderSummary, type OrderView } from '@/components/checkout/order-summary'

export const metadata: Metadata = { title: 'Chi tiết đơn hàng', robots: { index: false } }

type Address = {
  full_name: string
  phone: string
  detail: string
  ward_name: string
  district_name?: string | null
  province_name: string
}

async function Detail({ params }: PageProps<'/account/orders/[code]'>) {
  const { code } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select(
      'id, code, status, payment_method, subtotal, shipping_fee, discount, total, created_at, shipping_address, note, cancel_reason, order_items(qty, unit_price, line_total, snapshot), shipments(carrier, tracking_code, status)',
    )
    .eq('code', decodeURIComponent(code).toUpperCase())
    .maybeSingle()
  if (!data) notFound()

  const order = { ...data, items: data.order_items } as unknown as OrderView
  const addr = data.shipping_address as unknown as Address
  const cancellable = data.status === 'pending_payment' || data.status === 'confirmed'

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="border border-ink bg-white p-5">
        <OrderSummary order={order} />
      </div>
      <aside className="space-y-4 text-sm">
        <div className="border border-ink bg-white p-4">
          <p className="font-mono text-[11px] uppercase text-muted">Đặt lúc</p>
          <p>{formatDate(data.created_at, true)}</p>
          <p className="mt-3 font-mono text-[11px] uppercase text-muted">Giao đến</p>
          <p className="font-semibold">
            {addr.full_name} · {addr.phone}
          </p>
          <p>
            {[addr.detail, addr.ward_name, addr.district_name, addr.province_name]
              .filter(Boolean)
              .join(', ')}
          </p>
          {data.note && (
            <>
              <p className="mt-3 font-mono text-[11px] uppercase text-muted">Ghi chú</p>
              <p>{data.note}</p>
            </>
          )}
          {data.cancel_reason && (
            <>
              <p className="mt-3 font-mono text-[11px] uppercase text-muted">Lý do hủy</p>
              <p>{data.cancel_reason}</p>
            </>
          )}
        </div>
        {cancellable && <CancelOrderButton orderId={data.id} />}
        <Link href="/account/orders" className="block underline">
          ← Tất cả đơn
        </Link>
      </aside>
    </div>
  )
}

export default function OrderDetailPage(props: PageProps<'/account/orders/[code]'>) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
      <Detail {...props} />
    </Suspense>
  )
}
