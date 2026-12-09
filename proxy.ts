import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

/**
 * Chạy trước mọi request trang: làm mới phiên Supabase (token hết hạn) và chặn sớm
 * /account, /admin khi chưa đăng nhập. Quyền thật được kiểm tra lại ở trang và bằng RLS.
 */
export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request)
  const path = request.nextUrl.pathname

  if ((path.startsWith('/account') || path.startsWith('/admin')) && (!user || user.isAnonymous)) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = `?next=${encodeURIComponent(path)}`
    return NextResponse.redirect(url)
  }
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/webhooks|api/cron|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)',
  ],
}
