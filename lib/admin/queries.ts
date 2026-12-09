import 'server-only'

import { requireStaff } from '@/lib/auth'
import type { DailyPoint } from '@/components/admin/revenue-chart'

export type Dashboard = {
  revenue_today: number
  revenue_7d: number
  revenue_30d: number
  orders_today: number
  to_process: number
  awaiting_payment: number
  daily: DailyPoint[]
  best_sellers: {
    name: string
    set_code: string | null
    condition: string | null
    qty: number
    revenue: number
  }[]
  low_stock: {
    id: string
    name: string
    set_code: string | null
    condition: string | null
    language: string
    stock: number
  }[]
  slow_movers: {
    id: string
    name: string
    set_code: string | null
    condition: string | null
    stock: number
    price: number
    since: string
  }[]
}

/**
 * Supabase client cho trang quản trị. Layout và page render song song nên mỗi trang
 * tự kiểm tra quyền (chuyển về /login) trước khi truy vấn, không dựa vào layout.
 */
export async function staffClient() {
  return (await requireStaff()).supabase
}

export async function getDashboard() {
  const supabase = await staffClient()
  const { data, error } = await supabase.rpc('admin_dashboard')
  if (error) throw error
  return data as unknown as Dashboard
}

/** Chuỗi tìm kiếm cho bộ lọc PostgREST: bỏ ký tự đặc biệt của cú pháp or=(...). */
export function safeSearch(q: string | undefined) {
  return (q ?? '')
    .replace(/[^\p{L}\p{N}@.\-+ ]/gu, '')
    .trim()
    .slice(0, 60)
}
