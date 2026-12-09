import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDashboard } from '@/lib/admin/queries'
import { formatDate, formatVND } from '@/lib/format'
import { PageTitle, Stat, Table } from '@/components/admin/ui'
import { RevenueChart } from '@/components/admin/revenue-chart'
import { buttonClass } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Báo cáo' }

async function Reports() {
  const d = await getDashboard()
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Doanh thu 7 ngày" value={formatVND(d.revenue_7d)} />
        <Stat label="Doanh thu 30 ngày" value={formatVND(d.revenue_30d)} />
        <Stat
          label="Trung bình mỗi ngày (30 ngày)"
          value={formatVND(Math.round(d.revenue_30d / 30))}
        />
      </div>
      <RevenueChart data={d.daily} />
      <section>
        <h2 className="mb-2 font-semibold">Bán chạy 30 ngày</h2>
        <Table>
          <thead>
            <tr>
              <th>#</th>
              <th>Sản phẩm</th>
              <th>Set</th>
              <th>Tình trạng</th>
              <th className="text-right">Số lượng</th>
              <th className="text-right">Doanh thu</th>
            </tr>
          </thead>
          <tbody>
            {d.best_sellers.map((b, i) => (
              <tr key={`${b.name}-${b.set_code}-${b.condition}`}>
                <td className="font-mono text-xs text-muted">{i + 1}</td>
                <td className="font-medium">{b.name}</td>
                <td className="font-mono text-xs">{b.set_code ?? '—'}</td>
                <td>{b.condition ?? '—'}</td>
                <td className="text-right font-mono">{b.qty}</td>
                <td className="text-right tabular-nums">{formatVND(b.revenue)}</td>
              </tr>
            ))}
            {d.best_sellers.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-muted">
                  Chưa có đơn trong 30 ngày
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </section>
      <section>
        <h2 className="mb-1 font-semibold">Tồn lâu: không bán được trong 60 ngày</h2>
        <p className="mb-2 text-sm text-muted">
          Sắp theo giá trị tồn (giá × số lượng). Cân nhắc giảm giá hoặc đưa vào combo.
        </p>
        <Table>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Set</th>
              <th>Tình trạng</th>
              <th className="text-right">Tồn</th>
              <th className="text-right">Giá</th>
              <th>Nhập từ</th>
            </tr>
          </thead>
          <tbody>
            {d.slow_movers.map((s) => (
              <tr key={s.id}>
                <td className="font-medium">{s.name}</td>
                <td className="font-mono text-xs">{s.set_code ?? '—'}</td>
                <td>{s.condition ?? '—'}</td>
                <td className="text-right font-mono">{s.stock}</td>
                <td className="text-right tabular-nums">{formatVND(s.price)}</td>
                <td className="text-xs text-muted">{formatDate(s.since)}</td>
              </tr>
            ))}
            {d.slow_movers.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-muted">
                  Không có hàng tồn lâu
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </section>
    </div>
  )
}

export default function ReportsPage() {
  return (
    <>
      <PageTitle title="Báo cáo">
        <a href="/admin/reports/orders.csv" className={buttonClass('outline', 'sm')}>
          Xuất đơn 30 ngày (CSV)
        </a>
      </PageTitle>
      <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
        <Reports />
      </Suspense>
    </>
  )
}
