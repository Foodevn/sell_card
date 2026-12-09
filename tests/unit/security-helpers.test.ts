import { describe, expect, it } from 'vitest'
import { rateLimit } from '@/lib/rate-limit'

describe('rateLimit', () => {
  it('chặn khi vượt số lần trong cửa sổ thời gian', () => {
    const key = `test:${Math.random()}`
    const results = Array.from({ length: 4 }, () => rateLimit(key, 3, 60_000))
    expect(results).toEqual([true, true, true, false])
  })
})

describe('cookie khách vãng lai (HMAC)', async () => {
  process.env.APP_SECRET = 'unit-test-secret'
  const { signGuestId, verifyGuestId } = await import('@/lib/auth')
  const id = '2c7a9a52-8c1e-4b1e-9d36-0f0c7e3c1a11'

  it('ký rồi kiểm lại đúng id', () => expect(verifyGuestId(signGuestId(id))).toBe(id))

  it('từ chối cookie bị sửa id hoặc chữ ký', () => {
    const [, mac] = signGuestId(id).split('.')
    expect(verifyGuestId(`11111111-1111-1111-1111-111111111111.${mac}`)).toBeNull()
    expect(verifyGuestId(`${id}.AAAA`)).toBeNull()
    expect(verifyGuestId(undefined)).toBeNull()
  })
})
