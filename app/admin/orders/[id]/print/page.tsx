import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { SHOP_NAME } from '@/lib/env'
import { formatDate, formatVND, PAYMENT_METHOD_LABEL, specLabel } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import type { OrderSnapshot } from '@/lib/types'
import { PrintButton } from '@/components/admin/print-button'

type Address = {
  full_name: string
  phone: string
  detail: string
  ward_name: string
  district_name: string | null
  province_name: string
}

async function Slip({ params }: Pick<PageProps<'/admin/orders/[id]/print'>, 'params'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const supabase = await createClient()
  const { data: o } = await supabase
    .from('orders')
    .select(
      'code, created_at, payment_method, paid_at, subtotal, shipping_fee, discount, total, note, shipping_address, order_items(qty, unit_price, line_total, snapshot)',
    )
    .eq('id', id)
    .maybeSingle()
  if (!o) notFound()
  const a = o.shipping_address as unknown as Address
  const collect = o.payment_method === 'cod' && !o.paid_at ? o.total : 0

  return (
    <div className="mx-auto max-w-[720px] bg-white p-8 text-ink print:p-0">
      <div className="mb-4 flex justify-end print:hidden">
        <PrintButton />
      </div>
      <header className="flex items-start justify-between border-b-2 border-ink pb-3">
        <div>
          <p className="font-display text-lg uppercase">{SHOP_NAME}</p>
          <p className="text-xs">Phiếu giao hàng</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xl font-bold">{o.code}</p>
          <p className="text-xs">{formatDate(o.created_at, true)}</p>
        </div>
      </header>
      <section className="grid grid-cols-2 gap-4 border-b border-ink py-3 text-sm">
        <div>
          <p className="font-mono text-[11px] uppercase">Người nhận</p>
          <p className="font-semibold">{a.full_name}</p>
          <p>{a.phone}</p>
          <p>
            {[a.detail, a.ward_name, a.district_name, a.province_name].filter(Boolean).join(', ')}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[11px] uppercase">Thu hộ (COD)</p>
          <p className="text-2xl font-bold">{formatVND(collect)}</p>
          <p className="text-xs">{PAYMENT_METHOD_LABEL[o.payment_method]}</p>
        </div>
      </section>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="border-b border-ink text-left font-mono text-[11px] uppercase">
            <th className="py-1">Sản phẩm</th>
            <th className="py-1 text-right">SL</th>
            <th className="py-1 text-right">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {o.order_items.map((it, i) => {
            const s = it.snapshot as unknown as OrderSnapshot
            return (
              <tr key={i} className="border-b border-grid">
                <td className="py-1">
                  {s.name}
                  <div className="font-mono text-[10px] uppercase">
                    {specLabel([
                      s.set_code,
                      s.number,
                      s.condition,
                      s.language,
                      s.grader && `${s.grader} ${s.grade}`,
                      s.cert_number && `#${s.cert_number}`,
                    ])}
                  </div>
                </td>
                <td className="py-1 text-right">{it.qty}</td>
                <td className="py-1 text-right">{formatVND(it.line_total)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <dl className="ml-auto mt-3 w-64 space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>Tạm tính</dt>
          <dd>{formatVND(o.subtotal)}</dd>
        </div>
        {o.discount > 0 && (
          <div className="flex justify-between">
            <dt>Giảm giá</dt>
            <dd>−{formatVND(o.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Vận chuyển</dt>
          <dd>{formatVND(o.shipping_fee)}</dd>
        </div>
        <div className="flex justify-between border-t border-ink pt-1 font-bold">
          <dt>Tổng</dt>
          <dd>{formatVND(o.total)}</dd>
        </div>
      </dl>
      {o.note && <p className="mt-4 border border-ink p-2 text-sm">Ghi chú: {o.note}</p>}
      <p className="mt-6 text-xs">
        Kiểm tra: thẻ trong sleeve + toploader, kẹp bìa cứng, bọc chống nước. Quay video khi đóng
        gói.
      </p>
    </div>
  )
}

export default function PrintPage({ params }: PageProps<'/admin/orders/[id]/print'>) {
  return (
    <Suspense fallback={null}>
      <Slip params={params} />
    </Suspense>
  )
}
