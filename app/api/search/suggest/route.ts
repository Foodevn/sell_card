import { NextResponse, type NextRequest } from 'next/server'
import { createPublicClient } from '@/lib/supabase/public'
import { clientIp, rateLimit } from '@/lib/rate-limit'

// Gợi ý khi gõ ở ô tìm kiếm.
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim().slice(0, 60) ?? ''
  if (q.length < 2) return NextResponse.json([])
  if (!rateLimit(`suggest:${clientIp(request.headers)}`, 120, 60_000)) {
    return NextResponse.json([], { status: 429 })
  }
  const { data, error } = await createPublicClient().rpc('search_suggest', { p_q: q })
  if (error) return NextResponse.json([], { status: 500 })
  return NextResponse.json(data, { headers: { 'Cache-Control': 'public, max-age=60' } })
}
