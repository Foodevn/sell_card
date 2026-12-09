'use client'

import { createBrowserClient } from '@supabase/ssr'
import { AUTH_COOKIE_NAME, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/env'
import type { Database } from './database.types'

/** Supabase client cho Client Components (đọc phiên từ cookie). */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { name: AUTH_COOKIE_NAME },
  })
}
