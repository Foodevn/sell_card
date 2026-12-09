import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { io } from 'next/cache'
import { cookies } from 'next/headers'
import { AUTH_COOKIE_NAME, SUPABASE_PUBLISHABLE_KEY, serverSupabaseUrl } from '@/lib/env'
import type { Database } from './database.types'

/**
 * Supabase client theo phiên của người dùng (Server Components, Server Actions, Route Handlers).
 * Truy vấn chạy với quyền của người dùng nên RLS áp dụng.
 */
export async function createClient() {
  const cookieStore = await cookies()
  // Dữ liệu theo phiên luôn render lúc có request: getClaims() và lọc giỏ hàng đọc giờ hiện tại,
  // việc đó không được nằm trong phần render trước (partial prefetching cho phép cookies() chạy ở đó).
  await io()
  return createServerClient<Database>(serverSupabaseUrl(), SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { name: AUTH_COOKIE_NAME },
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Server Component không ghi được cookie; proxy.ts đã làm mới phiên.
        }
      },
    },
  })
}
