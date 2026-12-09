import { getStaffRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v)
  // Chặn CSV injection khi mở bằng Excel.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
  return /[",\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** Xuất đơn 30 ngày gần nhất cho kế toán. Chỉ nhân viên. */
export async function GET() {
  const supabase = await createClient()
  if (!(await getStaffRole(supabase))) return new Response('Forbidden', { status: 403 })
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString()
  const { data, error } = await supabase
    .from('orders')
    .select(
      'code, created_at, status, payment_method, subtotal, discount, shipping_fee, total, paid_at, email, shipping_address',
    )
    .gte('created_at', since)
    .order('created_at')
  if (error) return new Response(error.message, { status: 500 })
  const header = [
    'code',
    'created_at',
    'status',
    'payment_method',
    'subtotal',
    'discount',
    'shipping_fee',
    'total',
    'paid_at',
    'email',
    'name',
    'phone',
    'province',
  ]
  const lines = data.map((o) => {
    const a = o.shipping_address as { full_name?: string; phone?: string; province_name?: string }
    return [
      o.code,
      o.created_at,
      o.status,
      o.payment_method,
      o.subtotal,
      o.discount,
      o.shipping_fee,
      o.total,
      o.paid_at,
      o.email,
      a.full_name,
      a.phone,
      a.province_name,
    ]
      .map(csvCell)
      .join(',')
  })
  return new Response('﻿' + [header.join(','), ...lines].join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="don-hang-30-ngay.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
