import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type Supabase = Awaited<ReturnType<typeof createClient>>

export type SessionUser = { id: string; email: string | null; isAnonymous: boolean }

/** Người dùng hiện tại (kể cả khách vãng lai ẩn danh), xác thực chữ ký JWT. */
export async function getSessionUser(supabase?: Supabase): Promise<SessionUser | null> {
  const client = supabase ?? (await createClient())
  const { data } = await client.auth.getClaims()
  const c = data?.claims
  if (!c) return null
  return {
    id: c.sub as string,
    email: (c.email as string) || null,
    isAnonymous: Boolean(c.is_anonymous),
  }
}

/** Người dùng đã đăng nhập thật (không phải ẩn danh). */
export async function getMember(supabase?: Supabase) {
  const user = await getSessionUser(supabase)
  return user && !user.isAnonymous ? user : null
}

/**
 * Khách vãng lai thêm vào giỏ: tạo phiên ẩn danh để có user_id,
 * nhờ vậy RLS và giữ hàng chạy giống người đã đăng nhập.
 */
export async function ensureSession(supabase: Supabase) {
  const user = await getSessionUser(supabase)
  if (user) return user
  const { data, error } = await supabase.auth.signInAnonymously()
  if (error || !data.user) throw new Error(error?.message ?? 'Không tạo được phiên')
  return { id: data.user.id, email: null, isAnonymous: true }
}

export async function getStaffRole(supabase?: Supabase) {
  const client = supabase ?? (await createClient())
  const user = await getMember(client)
  if (!user) return null
  const { data } = await client.from('staff').select('role').eq('user_id', user.id).maybeSingle()
  return data ? { user, role: data.role } : null
}

/** Chặn trang/action admin. RLS vẫn chặn thêm một lớp ở database. */
export async function requireStaff(opts: { admin?: boolean } = {}) {
  const supabase = await createClient()
  const staff = await getStaffRole(supabase)
  if (!staff) redirect('/login?next=/admin')
  if (opts.admin && staff.role !== 'admin') redirect('/admin?denied=1')
  return { supabase, ...staff }
}

// ---------- Cookie ký HMAC: nhớ id khách vãng lai trước khi chuyển sang Google ----------
export const GUEST_COOKIE = 'cv_guest'

function secret() {
  return process.env.APP_SECRET || process.env.SUPABASE_SECRET_KEY || 'dev-only'
}

export function signGuestId(id: string) {
  const mac = createHmac('sha256', secret()).update(id).digest('base64url')
  return `${id}.${mac}`
}

export function verifyGuestId(value: string | undefined | null) {
  if (!value) return null
  const [id, mac] = value.split('.')
  if (!id || !mac) return null
  const expected = createHmac('sha256', secret()).update(id).digest('base64url')
  const a = Buffer.from(mac)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b) ? id : null
}
