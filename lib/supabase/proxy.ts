import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { AUTH_COOKIE_NAME, SUPABASE_PUBLISHABLE_KEY, serverSupabaseUrl } from '@/lib/env'

/** Làm mới phiên đăng nhập trên mỗi request và trả về người dùng (nếu có). */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(serverSupabaseUrl(), SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { name: AUTH_COOKIE_NAME },
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        )
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value))
      },
    },
  })

  // Không chèn code giữa createServerClient và getClaims (theo hướng dẫn của @supabase/ssr).
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  const user = claims
    ? { id: claims.sub as string, isAnonymous: Boolean(claims.is_anonymous) }
    : null

  return { response, user }
}
