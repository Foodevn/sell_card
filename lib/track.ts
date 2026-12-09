import 'server-only'

import { headers } from 'next/headers'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { OrderView } from '@/components/checkout/order-summary'

export type TrackResult = { order: OrderView | null; limited: boolean }

/**
 * Tra cứu đơn: chủ đơn (cùng phiên) xem được ngay; người khác cần đúng số điện thoại nhận hàng.
 * Giới hạn 20 lần/10 phút mỗi IP để không dò được số điện thoại.
 */
export async function trackOrder(code: string, phone?: string): Promise<TrackResult> {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return { order: null, limited: false }

  const supabase = await createClient()
  const { data: own } = await supabase
    .from('orders')
    .select(
      'code, status, payment_method, subtotal, shipping_fee, discount, total, created_at, order_items(qty, unit_price, line_total, snapshot), shipments(carrier, tracking_code, status)',
    )
    .eq('code', normalized)
    .maybeSingle()
  if (own)
    return { order: { ...own, items: own.order_items } as unknown as OrderView, limited: false }

  if (!phone) return { order: null, limited: false }
  if (!rateLimit(`track:${clientIp(await headers())}`, 20, 10 * 60_000))
    return { order: null, limited: true }
  const { data } = await createAdminClient().rpc('track_order', {
    p_code: normalized,
    p_phone: phone,
  })
  return { order: (data as unknown as OrderView) ?? null, limited: false }
}
