// Biến môi trường dùng chung. Biến NEXT_PUBLIC_* được nhúng vào bundle trình duyệt.

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:54321'
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(
  /\/$/,
  '',
)
export const SHOP_NAME = process.env.NEXT_PUBLIC_SHOP_NAME ?? 'Card Vault'

// Tên cookie cố định cho cả client trình duyệt và server: @supabase/ssr mặc định đặt tên
// theo hostname, mà trình duyệt gọi 127.0.0.1 còn server trong Docker gọi host.docker.internal.
export const AUTH_COOKIE_NAME = 'sb-cardvault-auth-token'

/** URL server dùng để gọi Supabase: trong Docker là host.docker.internal, còn lại như trình duyệt. */
export function serverSupabaseUrl() {
  return process.env.SUPABASE_INTERNAL_URL || SUPABASE_URL
}

export const SUPPORT = {
  zalo: process.env.NEXT_PUBLIC_ZALO_URL ?? '',
  messenger: process.env.NEXT_PUBLIC_MESSENGER_URL ?? '',
}

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''
