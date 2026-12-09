import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Dự phòng cho pg_cron: nhả hàng hết hạn giữ và hủy đơn quá hạn thanh toán.
 * Vercel Cron gọi kèm header Authorization: Bearer <CRON_SECRET> (xem vercel.json).
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const admin = createAdminClient()
  const [holds, orders] = await Promise.all([
    admin.rpc('release_expired_holds'),
    admin.rpc('expire_unpaid_orders'),
  ])
  if (holds.error || orders.error) {
    return NextResponse.json(
      { error: holds.error?.message ?? orders.error?.message },
      { status: 500 },
    )
  }
  return NextResponse.json({ released_holds: holds.data, expired_orders: orders.data })
}
