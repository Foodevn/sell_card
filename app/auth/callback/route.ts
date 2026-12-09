import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { GUEST_COOKIE, verifyGuestId } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

/** Google OAuth và link xác nhận email quay về đây: đổi code lấy phiên đăng nhập. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl
  const code = url.searchParams.get('code')
  const nextParam = url.searchParams.get('next') ?? '/account'
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/account'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const store = await cookies()
      const guestId = verifyGuestId(store.get(GUEST_COOKIE)?.value)
      store.delete(GUEST_COOKIE)
      if (guestId && data.user && guestId !== data.user.id) {
        await createAdminClient().rpc('transfer_guest_data', {
          p_from: guestId,
          p_to: data.user.id,
        })
      }
      return NextResponse.redirect(new URL(next, url.origin))
    }
  }
  return NextResponse.redirect(new URL('/login?error=callback', url.origin))
}
