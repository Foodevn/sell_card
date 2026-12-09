import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { formatVND } from '@/lib/format'
import { verifyReturn } from '@/lib/payments/vnpay'
import { vietqrInfo } from '@/lib/payments/vietqr'
import { paramOne } from '@/lib/search-params'
import { createClient } from '@/lib/supabase/server'
import { HoldTimer } from '@/components/cart/hold-timer'
import { OrderSummary, type OrderView } from '@/components/checkout/order-summary'
import { Alert } from '@/components/ui/alert'
import { buttonClass } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Kết quả đặt hàng', robots: { index: false } }

async function Result({ searchParams }: PageProps<'/checkout/result'>) {
  const sp = await searchParams
  // VNPay chuyển khách về kèm tham số vnp_*: chỉ để hiển thị. Trạng thái đơn chỉ đổi khi nhận IPN.
  const query = new URLSearchParams(
    Object.entries(sp).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])),
  )
  const vnp = query.has('vnp_TxnRef') ? verifyReturn(query) : null
  const code = vnp?.orderCode || paramOne(sp.code) || ''

  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select(
      'code, status, payment_method, subtotal, shipping_fee, discount, total, created_at, expires_at, order_items(qty, unit_price, line_total, snapshot), shipments(carrier, tracking_code, status)',
    )
    .eq('code', code)
    .maybeSingle()

  if (!data) {
    return (
      <Alert tone="info">
        Không tìm thấy đơn trong phiên này. Bạn có thể{' '}
        <Link href="/track" className="underline">
          tra cứu đơn bằng mã đơn và số điện thoại
        </Link>
        .
      </Alert>
    )
  }
  const order = {
    ...data,
    items: data.order_items,
    shipments: data.shipments,
  } as unknown as OrderView & { expires_at: string | null }

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        {order.status === 'pending_payment' && order.payment_method === 'vietqr' && (
          <VietQrBox code={order.code} total={order.total} expiresAt={order.expires_at} />
        )}
        {order.status === 'pending_payment' && order.payment_method === 'vnpay' && (
          <Alert tone={vnp && !vnp.success ? 'error' : 'warn'}>
            {vnp && !vnp.success
              ? 'Thanh toán VNPay chưa thành công. Đơn được giữ 30 phút, bạn có thể đặt lại hoặc liên hệ shop.'
              : 'Đang chờ VNPay xác nhận thanh toán. Trang sẽ cập nhật khi shop nhận được kết quả.'}
          </Alert>
        )}
        {(order.status === 'paid' || order.status === 'confirmed') && (
          <div className="border border-ink bg-white p-6">
            <p className="font-display text-sm uppercase text-accent">Order placed</p>
            <h2 className="mt-2 text-2xl font-bold">Cảm ơn bạn đã đặt hàng!</h2>
            <p className="mt-2 text-sm text-muted">
              {order.status === 'paid'
                ? 'Shop đã nhận thanh toán.'
                : 'Shop sẽ gọi xác nhận và giao hàng, bạn trả tiền khi nhận.'}{' '}
              Mã đơn của bạn là <b className="font-mono text-ink">{order.code}</b>.
            </p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/" className={buttonClass('outline')}>
            Tiếp tục mua sắm
          </Link>
          <Link href={`/track/${order.code}`} className={buttonClass('ghost')}>
            Theo dõi đơn
          </Link>
        </div>
      </div>
      <div className="border border-ink bg-white p-5">
        <OrderSummary order={order} />
      </div>
    </div>
  )
}

function VietQrBox({
  code,
  total,
  expiresAt,
}: {
  code: string
  total: number
  expiresAt: string | null
}) {
  const qr = vietqrInfo(code, total)
  return (
    <div className="border border-ink bg-white p-5">
      <p className="font-mono text-xs uppercase tracking-wider text-muted">Chuyển khoản VietQR</p>
      <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* Ảnh QR do VietQR tạo theo số tài khoản, số tiền và nội dung. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qr.imageUrl}
          alt={`Mã QR chuyển khoản ${formatVND(total)}`}
          width={220}
          height={220}
          className="border border-grid"
        />
        <dl className="space-y-1 text-sm">
          <div>
            <dt className="inline text-muted">Ngân hàng: </dt>
            <dd className="inline font-semibold">{qr.bank}</dd>
          </div>
          <div>
            <dt className="inline text-muted">Số tài khoản: </dt>
            <dd className="inline font-mono font-semibold">{qr.account}</dd>
          </div>
          <div>
            <dt className="inline text-muted">Chủ tài khoản: </dt>
            <dd className="inline font-semibold">{qr.name}</dd>
          </div>
          <div>
            <dt className="inline text-muted">Số tiền: </dt>
            <dd className="inline font-semibold">{formatVND(total)}</dd>
          </div>
          <div>
            <dt className="inline text-muted">Nội dung: </dt>
            <dd className="inline font-mono font-semibold text-accent">{qr.content}</dd>
          </div>
          {expiresAt && (
            <div className="pt-2">
              <dt className="inline text-muted">Đơn giữ thêm: </dt>
              <dd className="inline">
                <HoldTimer expiresAt={expiresAt} className="font-bold" />
              </dd>
            </div>
          )}
        </dl>
      </div>
      <p className="mt-4 text-xs text-muted">
        Ghi đúng nội dung chuyển khoản để shop xác nhận nhanh. Quá 30 phút chưa nhận được tiền, đơn
        sẽ tự hủy.
      </p>
    </div>
  )
}

export default function ResultPage(props: PageProps<'/checkout/result'>) {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8">
      <h1 className="mb-6 border-b border-ink pb-3 text-2xl font-bold md:text-3xl">Đặt hàng</h1>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" aria-busy="true" />}>
        <Result {...props} />
      </Suspense>
    </div>
  )
}
