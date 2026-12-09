import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { safeSearch } from '@/lib/admin/queries'
import { formatDate, formatVND, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from '@/lib/format'
import { paramOne } from '@/lib/search-params'
import { createClient } from '@/lib/supabase/server'
import type { OrderStatus } from '@/lib/types'
import { Empty, PageTitle, Pager, Table, Tabs } from '@/components/admin/ui'
import { StatusPill } from '@/components/checkout/order-summary'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'

export const metadata: Metadata = { title: 'Đơn hàng' }

const PAGE = 30
const TABS: { key: string; label: string; statuses?: OrderStatus[] }[] = [
  { key: 'open', label: 'Cần xử lý', statuses: ['confirmed', 'paid', 'packing'] },
  {
    key: 'pending_payment',
    label: ORDER_STATUS_LABEL.pending_payment,
    statuses: ['pending_payment'],
  },
  { key: 'shipping', label: ORDER_STATUS_LABEL.shipping, statuses: ['shipping'] },
  { key: 'delivered', label: ORDER_STATUS_LABEL.delivered, statuses: ['delivered'] },
  { key: 'cancelled', label: 'Hủy / hoàn tiền', statuses: ['cancelled', 'refunded'] },
  { key: 'all', label: 'Tất cả' },
]

type Address = { full_name: string; phone: string; province_name: string }

async function Orders({ searchParams }: Pick<PageProps<'/admin/orders'>, 'searchParams'>) {
  const sp = await searchParams
  const tab = TABS.find((t) => t.key === paramOne(sp.status)) ?? TABS[0]
  const q = safeSearch(paramOne(sp.q))
  const page = Math.max(1, Number(paramOne(sp.page)) || 1)

  const supabase = await createClient()
  let query = supabase
    .from('orders')
    .select(
      'id, code, status, payment_method, total, created_at, email, shipping_address, order_items(qty)',
    )
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE, page * PAGE)
  if (tab.statuses) query = query.in('status', tab.statuses)
  if (q)
    query = query.or(
      `code.ilike.*${q}*,email.ilike.*${q}*,shipping_address->>phone.ilike.*${q}*,shipping_address->>full_name.ilike.*${q}*`,
    )
  const { data, error } = await query
  if (error) throw error
  const rows = data.slice(0, PAGE)

  const href = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams()
    const merged = { status: tab.key, q, page: undefined, ...p }
    Object.entries(merged).forEach(([k, v]) => v !== undefined && v !== '' && u.set(k, String(v)))
    return `/admin/orders?${u}`
  }

  return (
    <>
      <Tabs
        items={TABS.map((t) => ({
          href: href({ status: t.key }),
          label: t.label,
          active: t.key === tab.key,
        }))}
      />
      <form className="mb-4 flex max-w-md gap-2">
        <input type="hidden" name="status" value={tab.key} />
        <Input name="q" defaultValue={q} placeholder="Mã đơn, SĐT, email, tên khách" />
        <Button variant="dark">Tìm</Button>
      </form>
      {rows.length === 0 ? (
        <Empty>Không có đơn nào.</Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách</th>
              <th>Trạng thái</th>
              <th>Thanh toán</th>
              <th className="text-right">Món</th>
              <th className="text-right">Tổng</th>
              <th>Đặt lúc</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => {
              const a = o.shipping_address as unknown as Address
              return (
                <tr key={o.id} className="hover:bg-paper">
                  <td>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-mono font-semibold underline-offset-2 hover:underline"
                    >
                      {o.code}
                    </Link>
                  </td>
                  <td>
                    {a.full_name}
                    <div className="font-mono text-xs text-muted">{a.phone}</div>
                  </td>
                  <td>
                    <StatusPill status={o.status} />
                  </td>
                  <td className="text-xs">{PAYMENT_METHOD_LABEL[o.payment_method]}</td>
                  <td className="text-right font-mono">
                    {o.order_items.reduce((n, i) => n + i.qty, 0)}
                  </td>
                  <td className="text-right font-semibold tabular-nums">{formatVND(o.total)}</td>
                  <td className="whitespace-nowrap text-xs text-muted">
                    {formatDate(o.created_at, true)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}
      <Pager page={page} hasNext={data.length > PAGE} href={(p) => href({ page: p })} />
    </>
  )
}

export default function AdminOrdersPage({ searchParams }: PageProps<'/admin/orders'>) {
  return (
    <>
      <PageTitle title="Đơn hàng" />
      <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  )
}
