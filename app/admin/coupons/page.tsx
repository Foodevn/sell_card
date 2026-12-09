import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getStaffRole } from '@/lib/auth'
import { formatDate, formatVND } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import { CouponForm, CouponToggle } from '@/components/admin/admin-forms'
import { PageTitle, Table } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Mã giảm giá' }

async function Coupons() {
  const supabase = await createClient()
  const [staff, { data, error }] = await Promise.all([
    getStaffRole(supabase),
    supabase.from('coupons').select('*').order('created_at', { ascending: false }),
  ])
  if (error) throw error
  const isAdmin = staff?.role === 'admin'
  return (
    <>
      {isAdmin ? (
        <details className="mb-6 border border-ink bg-white">
          <summary className="cursor-pointer px-4 py-3 font-semibold">+ Tạo mã giảm giá</summary>
          <div className="border-t border-grid p-4">
            <CouponForm />
          </div>
        </details>
      ) : (
        <p className="mb-4 text-sm text-muted">Chỉ quản trị viên được tạo và tắt mã.</p>
      )}
      <Table>
        <thead>
          <tr>
            <th>Mã</th>
            <th>Giảm</th>
            <th>Điều kiện</th>
            <th>Đã dùng</th>
            <th>Hiệu lực</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {data.map((c) => (
            <tr key={c.id} className={c.active ? '' : 'text-muted'}>
              <td className="font-mono font-semibold">{c.code}</td>
              <td>
                {c.type === 'percent' ? `${c.value}%` : formatVND(c.value)}
                {c.max_discount && (
                  <span className="text-xs text-muted"> (tối đa {formatVND(c.max_discount)})</span>
                )}
              </td>
              <td className="text-xs">
                {c.min_total > 0 ? `Đơn từ ${formatVND(c.min_total)}` : '—'}
              </td>
              <td className="font-mono text-xs">
                {c.used_count}
                {c.max_uses ? ` / ${c.max_uses}` : ''}
              </td>
              <td className="text-xs">
                {c.starts_at ? formatDate(c.starts_at) : '…'} →{' '}
                {c.ends_at ? formatDate(c.ends_at) : '…'}
              </td>
              <td>
                {isAdmin ? (
                  <CouponToggle id={c.id} active={c.active} />
                ) : c.active ? (
                  'Đang bật'
                ) : (
                  'Đã tắt'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  )
}

export default function CouponsPage() {
  return (
    <>
      <PageTitle title="Mã giảm giá" />
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <Coupons />
      </Suspense>
    </>
  )
}
