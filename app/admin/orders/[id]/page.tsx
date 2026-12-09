import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { formatDate, formatVND } from '@/lib/format'
import { ghnConfigured } from '@/lib/shipping/ghn'
import { createClient } from '@/lib/supabase/server'
import { OrderActions, ShipmentForm } from '@/components/admin/order-actions'
import { PageTitle, Table } from '@/components/admin/ui'
import { OrderSummary, type OrderView } from '@/components/checkout/order-summary'

export const metadata: Metadata = { title: 'Chi tiết đơn' }

type Address = {
  full_name: string
  phone: string
  detail: string
  ward_name: string
  ward_code: string | null
  district_name: string | null
  district_id: number | null
  province_name: string
}

async function Detail({ params }: Pick<PageProps<'/admin/orders/[id]'>, 'params'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const supabase = await createClient()
  const { data: o } = await supabase
    .from('orders')
    .select(
      '*, coupons(code), order_items(qty, unit_price, line_total, snapshot), shipments(id, carrier, tracking_code, status, fee, created_at), payments(id, provider, provider_txn_id, amount, status, created_at)',
    )
    .eq('id', id)
    .maybeSingle()
  if (!o) notFound()
  const addr = o.shipping_address as unknown as Address
  const order = { ...o, items: o.order_items } as unknown as OrderView

  return (
    <>
      <PageTitle title={`Đơn ${o.code}`}>
        <Link href={`/admin/orders/${o.id}/print`} className="text-sm underline" target="_blank">
          In phiếu giao hàng
        </Link>
      </PageTitle>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <div className="border border-ink bg-white p-5">
            <OrderSummary order={order} />
            {o.coupons && <p className="mt-2 text-sm text-muted">Mã giảm giá: {o.coupons.code}</p>}
          </div>
          <section>
            <h2 className="mb-2 font-semibold">Thanh toán</h2>
            <Table>
              <thead>
                <tr>
                  <th>Cổng</th>
                  <th>Mã giao dịch</th>
                  <th>Trạng thái</th>
                  <th className="text-right">Số tiền</th>
                  <th>Lúc</th>
                </tr>
              </thead>
              <tbody>
                {o.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="uppercase">{p.provider}</td>
                    <td className="font-mono text-xs">{p.provider_txn_id ?? '—'}</td>
                    <td>{p.status}</td>
                    <td className="text-right tabular-nums">{formatVND(p.amount)}</td>
                    <td className="text-xs text-muted">{formatDate(p.created_at, true)}</td>
                  </tr>
                ))}
                {o.payments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted">
                      Chưa có giao dịch
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </section>
        </div>
        <aside className="space-y-4 text-sm">
          <div className="border border-ink bg-white p-4">
            <p className="font-mono text-[11px] uppercase text-muted">Giao đến</p>
            <p className="font-semibold">
              {addr.full_name} · <a href={`tel:${addr.phone}`}>{addr.phone}</a>
            </p>
            <p>
              {[addr.detail, addr.ward_name, addr.district_name, addr.province_name]
                .filter(Boolean)
                .join(', ')}
            </p>
            {o.email && <p className="mt-1 text-muted">{o.email}</p>}
            {o.note && (
              <p className="mt-3 border-l-2 border-accent pl-2">
                <span className="font-mono text-[11px] uppercase text-muted">Ghi chú: </span>
                {o.note}
              </p>
            )}
            <p className="mt-3 text-xs text-muted">
              Đặt lúc {formatDate(o.created_at, true)}
              {o.paid_at && ` · Thanh toán ${formatDate(o.paid_at, true)}`}
              {o.cancelled_at &&
                ` · Hủy ${formatDate(o.cancelled_at, true)}: ${o.cancel_reason ?? ''}`}
            </p>
          </div>
          <div className="border border-ink bg-white p-4">
            <p className="mb-3 font-mono text-[11px] uppercase text-muted">Xử lý đơn</p>
            <OrderActions
              orderId={o.id}
              status={o.status}
              paymentMethod={o.payment_method}
              paid={Boolean(o.paid_at)}
              ghnReady={ghnConfigured() && Boolean(addr.district_id && addr.ward_code)}
              hasShipment={o.shipments.length > 0}
            />
          </div>
          {!['cancelled', 'refunded', 'pending_payment'].includes(o.status) && (
            <div className="border border-ink bg-white p-4">
              <p className="mb-3 font-mono text-[11px] uppercase text-muted">Vận đơn</p>
              <ShipmentForm orderId={o.id} />
            </div>
          )}
        </aside>
      </div>
    </>
  )
}

export default function AdminOrderPage({ params }: PageProps<'/admin/orders/[id]'>) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
      <Detail params={params} />
    </Suspense>
  )
}
