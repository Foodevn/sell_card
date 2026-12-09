import 'server-only'

import type { OrderRow } from '@/components/account/order-list'
import { createClient } from '@/lib/supabase/server'

/** Đơn của người đang đăng nhập (RLS chỉ trả về đơn của chính họ). */
export async function getMyOrders(limit = 50): Promise<OrderRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select('id, code, status, total, created_at, order_items(qty)')
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data ?? []).map(({ order_items, ...o }) => ({
    ...o,
    item_count: order_items.reduce((n, it) => n + it.qty, 0),
  }))
}
