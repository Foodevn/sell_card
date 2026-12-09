import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { SUPABASE_PUBLISHABLE_KEY, serverSupabaseUrl } from '@/lib/env'
import type { Database } from './database.types'

/**
 * Client ẩn danh, không đọc cookie: dùng cho dữ liệu công khai (danh mục) bên trong
 * hàm 'use cache', nơi không được truy cập cookies().
 */
export function createPublicClient() {
  return createClient<Database>(serverSupabaseUrl(), SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
