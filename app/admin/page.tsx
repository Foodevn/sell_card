import Link from 'next/link'
import { Suspense } from 'react'
import { getDashboard } from '@/lib/admin/queries'
import { formatVND } from '@/lib/format'
import { PageTitle, Stat, Table } from '@/components/admin/ui'
import { RevenueChart } from '@/components/admin/revenue-chart'

async function Overview() {
  const d = await getDashboard()
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Stat label="Doanh thu hôm nay" value={formatVND(d.revenue_today)} />
        <Stat label="7 ngày" value={formatVND(d.revenue_7d)} />
        <Stat label="30 ngày" value={formatVND(d.revenue_30d)} />
        <Stat label="Đơn hôm nay" value={String(d.orders_today)} />
        <Stat
          label="Cần xử lý"
          value={String(d.to_process)}
          hint="Đã xác nhận, đã thanh toán, đang đóng gói"
          href="/admin/orders?status=open"
        />
        <Stat
          label="Chờ thanh toán"
          value={String(d.awaiting_payment)}
          hint="VietQR / VNPay"
          href="/admin/orders?status=pending_payment"
        />
      </div>
      <RevenueChart data={d.daily} />
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-semibold">Sắp hết hàng (≤ 2)</h2>
          <Link href="/admin/inventory?low=1" className="text-sm underline">
            Mở tồn kho
          </Link>
        </div>
        <Table>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Set</th>
              <th>Tình trạng</th>
              <th>Ngôn ngữ</th>
              <th className="text-right">Tồn</th>
            </tr>
          </thead>
          <tbody>
            {d.low_stock.map((l) => (
              <tr key={l.id}>
                <td className="font-medium">{l.name}</td>
                <td className="font-mono text-xs">{l.set_code ?? '—'}</td>
                <td>{l.condition ?? '—'}</td>
                <td>{l.language}</td>
                <td className="text-right font-mono">{l.stock}</td>
              </tr>
            ))}
            {d.low_stock.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted">
                  Không có mặt hàng sắp hết
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </section>
    </div>
  )
}

export default function AdminHome() {
  return (
    <>
      <PageTitle title="Tổng quan" />
      <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
        <Overview />
      </Suspense>
    </>
  )
}
