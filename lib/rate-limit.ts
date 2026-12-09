// Giới hạn số request theo IP (cửa sổ trượt, lưu trong bộ nhớ của từng instance).
// Đủ để chặn bot đơn giản; khi chạy nhiều instance nên chuyển sang Redis (Upstash) hoặc bảng Postgres.
const buckets = new Map<string, number[]>()

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    buckets.set(key, hits)
    return false
  }
  hits.push(now)
  buckets.set(key, hits)
  if (buckets.size > 10_000) buckets.clear()
  return true
}

export function clientIp(headers: Headers) {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || '127.0.0.1'
  )
}
