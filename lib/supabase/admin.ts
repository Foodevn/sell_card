import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { serverSupabaseUrl } from '@/lib/env'
import type { Database } from './database.types'

/**
 * Client quyền service_role: bỏ qua RLS. Chỉ dùng ở server cho việc hệ thống
 * (đặt hàng sau khi đã tính phí ship, webhook thanh toán, cron). Không bao giờ dùng ở trình duyệt.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY
  if (!key) throw new Error('Thiếu SUPABASE_SECRET_KEY')
  return createClient<Database>(serverSupabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
