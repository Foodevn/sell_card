import Link from 'next/link'
import { formatDate, formatVND } from '@/lib/format'
import type { OrderStatus } from '@/lib/types'
import { StatusPill } from '@/components/checkout/order-summary'

export type OrderRow = {
  id: string
  code: string
  status: OrderStatus
  total: number
  created_at: string
  item_count: number
}

export function OrderList({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0)
    return (
      <p className="border border-dashed border-ink p-6 text-center text-sm text-muted">
        Chưa có đơn hàng nào.{' '}
        <Link href="/" className="underline">
          Bắt đầu mua sắm
        </Link>
      </p>
    )
  return (
    <ul className="divide-y divide-grid border-y border-ink bg-white">
      {orders.map((o) => (
        <li key={o.id}>
          <Link
            href={`/account/orders/${o.code}`}
            className="grid grid-cols-[1fr_auto] items-center gap-2 px-3 py-3 hover:bg-paper sm:grid-cols-[1fr_auto_auto_auto] sm:gap-6"
          >
            <span className="font-mono text-sm font-semibold">{o.code}</span>
            <StatusPill status={o.status} />
            <span className="text-xs text-muted">
              {formatDate(o.created_at)} · {o.item_count} món
            </span>
            <span className="text-right font-semibold">{formatVND(o.total)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
