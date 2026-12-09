'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { GUEST_COOKIE, getSessionUser, signGuestId } from '@/lib/auth'
import { SITE_URL } from '@/lib/env'
import { errorMessage, type ActionState } from '@/lib/errors'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { emailLoginSchema, signupSchema, toE164 } from '@/lib/validators'

/** Chỉ cho phép chuyển hướng nội bộ sau đăng nhập. */
function safeNext(value: FormDataEntryValue | null) {
  const v = typeof value === 'string' ? value : ''
  return v.startsWith('/') && !v.startsWith('//') ? v : '/account'
}

async function tooMany() {
  return !rateLimit(`auth:${clientIp(await headers())}`, 20, 10 * 60_000)
}

/** Khách vãng lai đăng nhập: chuyển giỏ hàng và đơn đã đặt sang tài khoản thật. */
async function transferGuest(fromId: string | null, toId: string | undefined) {
  if (!fromId || !toId || fromId === toId) return
  await createAdminClient().rpc('transfer_guest_data', { p_from: fromId, p_to: toId })
}

const AUTH_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Email hoặc mật khẩu không đúng.',
  'User already registered': 'Email này đã có tài khoản, vui lòng đăng nhập.',
  'Email not confirmed': 'Bạn cần xác nhận email trước khi đăng nhập.',
  'Token has expired or is invalid': 'Mã OTP sai hoặc đã hết hạn.',
}
const authError = (m: string) => AUTH_MESSAGES[m] ?? errorMessage(m)

export async function signInWithPassword(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (await tooMany()) return { ok: false, message: 'Thử lại sau ít phút.' }
  const parsed = emailLoginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }
  const supabase = await createClient()
  const before = await getSessionUser(supabase)
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { ok: false, message: authError(error.message) }
  await transferGuest(before?.isAnonymous ? before.id : null, data.user?.id)
  redirect(safeNext(formData.get('next')))
}

export async function signUp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (await tooMany()) return { ok: false, message: 'Thử lại sau ít phút.' }
  const parsed = signupSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }
  const { email, password, full_name } = parsed.data
  const supabase = await createClient()
  const before = await getSessionUser(supabase)

  if (before?.isAnonymous) {
    // Nâng cấp tài khoản ẩn danh: giữ nguyên user_id nên giỏ hàng và đơn đã đặt vẫn còn.
    const { error } = await supabase.auth.updateUser({ email, password, data: { full_name } })
    if (error) return { ok: false, message: authError(error.message) }
    await supabase.from('profiles').update({ full_name }).eq('id', before.id)
  } else {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name }, emailRedirectTo: `${SITE_URL}/auth/callback` },
    })
    if (error) return { ok: false, message: authError(error.message) }
    if (!data.session)
      return {
        ok: true,
        message: 'Đã gửi email xác nhận. Vui lòng mở email để kích hoạt tài khoản.',
      }
  }
  redirect(safeNext(formData.get('next')))
}

export async function sendPhoneOtp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (await tooMany()) return { ok: false, message: 'Thử lại sau ít phút.' }
  const phone = String(formData.get('phone') ?? '')
  if (!/^(\+?84|0)\d{9,10}$/.test(phone.replace(/\s/g, '')))
    return { ok: false, message: 'Số điện thoại không hợp lệ' }
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) })
  if (error) return { ok: false, message: authError(error.message) }
  return { ok: true, message: 'Đã gửi mã OTP qua SMS.' }
}

export async function verifyPhoneOtp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (await tooMany()) return { ok: false, message: 'Thử lại sau ít phút.' }
  const phone = toE164(String(formData.get('phone') ?? ''))
  const token = String(formData.get('token') ?? '').trim()
  const supabase = await createClient()
  const before = await getSessionUser(supabase)
  const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' })
  if (error) return { ok: false, message: authError(error.message) }
  await transferGuest(before?.isAnonymous ? before.id : null, data.user?.id)
  redirect(safeNext(formData.get('next')))
}

export async function signInWithGoogle(formData: FormData) {
  const supabase = await createClient()
  const before = await getSessionUser(supabase)
  if (before?.isAnonymous) {
    // Nhớ id khách vãng lai (cookie ký HMAC) để chuyển giỏ hàng sau khi Google trả về.
    ;(await cookies()).set(GUEST_COOKIE, signGuestId(before.id), {
      httpOnly: true,
      sameSite: 'lax',
      secure: SITE_URL.startsWith('https'),
      maxAge: 600,
      path: '/',
    })
  }
  const next = safeNext(formData.get('next'))
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${SITE_URL}/auth/callback?next=${encodeURIComponent(next)}` },
  })
  if (error || !data.url) redirect('/login?error=google')
  redirect(data.url)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
