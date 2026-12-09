import Link from 'next/link'
import { formatVND, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, specLabel } from '@/lib/format'
import type { OrderSnapshot, OrderStatus, PaymentMethod } from '@/lib/types'
import { cn } from '@/lib/cn'

export type OrderView = {
  code: string
  status: OrderStatus
  payment_method: PaymentMethod
  subtotal: number
  shipping_fee: number
  discount: number
  total: number
  created_at: string
  items: { qty: number; unit_price: number; line_total: number; snapshot: OrderSnapshot }[]
  shipments?: { carrier: string; tracking_code: string | null; status: string }[]
}

const STATUS_TONE: Record<OrderStatus, string> = {
  pending_payment: 'bg-preorder text-white',
  confirmed: 'bg-ink text-white',
  paid: 'bg-ok text-white',
  packing: 'bg-ink text-white',
  shipping: 'bg-sky-700 text-white',
  delivered: 'bg-ok text-white',
  cancelled: 'bg-danger text-white',
  refunded: 'bg-muted text-white',
}

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        'inline-block px-2 py-0.5 font-mono text-[11px] uppercase',
        STATUS_TONE[status],
      )}
    >
      {ORDER_STATUS_LABEL[status]}
    </span>
  )
}

const STEPS: OrderStatus[] = ['confirmed', 'packing', 'shipping', 'delivered']

/** Thanh tiến trình đơn: xác nhận → đóng gói → giao → đã giao. */
export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'cancelled' || status === 'refunded' || status === 'pending_payment') return null
  const idx = status === 'paid' ? 0 : STEPS.indexOf(status)
  return (
    <ol className="grid grid-cols-4 border border-ink text-center text-[11px] sm:text-xs">
      {['Xác nhận', 'Đóng gói', 'Đang giao', 'Đã giao'].map((label, i) => (
        <li
          key={label}
          className={cn(
            'border-r border-ink px-1 py-2 last:border-r-0',
            i <= idx ? 'bg-ink text-white' : 'bg-white',
          )}
        >
          {label}
        </li>
      ))}
    </ol>
  )
}

export function OrderSummary({ order }: { order: OrderView }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-sm">ĐƠN {order.code}</span>
        <StatusPill status={order.status} />
      </div>
      <OrderProgress status={order.status} />
      <ul className="divide-y divide-grid border-y border-ink">
        {order.items.map((it, i) => {
          const s = it.snapshot
          const href =
            s.kind === 'single'
              ? `/card/${s.slug}`
              : s.kind === 'graded'
                ? undefined
                : `/product/${s.slug}`
          return (
            <li key={i} className="flex items-start justify-between gap-3 py-3 text-sm">
              <div>
                {href ? (
                  <Link href={href} className="font-semibold hover:underline">
                    {s.name}
                  </Link>
                ) : (
                  <span className="font-semibold">{s.name}</span>
                )}
                <div className="font-mono text-[11px] uppercase text-muted">
                  {specLabel([
                    s.set_code,
                    s.number,
                    s.condition,
                    s.language,
                    s.grader && `${s.grader} ${s.grade}`,
                    s.cert_number && `#${s.cert_number}`,
                  ])}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div>{formatVND(it.line_total)}</div>
                <div className="text-xs text-muted">× {it.qty}</div>
              </div>
            </li>
          )
        })}
      </ul>
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>Tạm tính</dt>
          <dd>{formatVND(order.subtotal)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-ok">
            <dt>Giảm giá</dt>
            <dd>−{formatVND(order.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Phí vận chuyển</dt>
          <dd>{formatVND(order.shipping_fee)}</dd>
        </div>
        <div className="flex justify-between border-t border-ink pt-2 text-base font-bold">
          <dt>Tổng</dt>
          <dd>{formatVND(order.total)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Thanh toán</dt>
          <dd>{PAYMENT_METHOD_LABEL[order.payment_method]}</dd>
        </div>
      </dl>
      {order.shipments && order.shipments.length > 0 && (
        <div className="border border-ink bg-white p-3 text-sm">
          {order.shipments.map((s, i) => (
            <p key={i}>
              Vận đơn {s.carrier.toUpperCase()}:{' '}
              <span className="font-mono font-semibold">{s.tracking_code ?? 'đang tạo'}</span>
              {s.carrier === 'ghn' && s.tracking_code && (
                <>
                  {' · '}
                  <a
                    className="underline"
                    href={`https://donhang.ghn.vn/?order_code=${encodeURIComponent(s.tracking_code)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Theo dõi
                  </a>
                </>
              )}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
