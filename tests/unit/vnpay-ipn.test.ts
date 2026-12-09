import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { hmac512, signData } from '@/lib/payments/vnpay'

const rpc = vi.fn()
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({ rpc }) }))

const SECRET = 'IPNSECRET'
process.env.VNPAY_HASH_SECRET = SECRET

const { GET } = await import('@/app/api/webhooks/vnpay/route')

function ipn(params: Record<string, string>, secret = SECRET) {
  const qs = new URLSearchParams({ ...params, vnp_SecureHash: hmac512(signData(params), secret) })
  return new NextRequest(`https://shop.test/api/webhooks/vnpay?${qs}`)
}

const ok = {
  vnp_Amount: '348000000',
  vnp_ResponseCode: '00',
  vnp_TransactionNo: '999',
  vnp_TransactionStatus: '00',
  vnp_TxnRef: 'CV-261209-00001',
}

describe('IPN VNPay', () => {
  beforeEach(() => rpc.mockReset())

  it('sai chữ ký: 97 và không chạm database', async () => {
    const res = await GET(ipn(ok, 'WRONG'))
    expect(await res.json()).toEqual({ RspCode: '97', Message: 'Invalid signature' })
    expect(rpc).not.toHaveBeenCalled()
  })

  it('thanh toán thành công: gọi mark_order_paid với số tiền đã chia 100', async () => {
    rpc.mockResolvedValue({ data: 'ok', error: null })
    const res = await GET(ipn(ok))
    expect((await res.json()).RspCode).toBe('00')
    expect(rpc).toHaveBeenCalledWith(
      'mark_order_paid',
      expect.objectContaining({
        p_code: 'CV-261209-00001',
        p_amount: 3_480_000,
        p_txn_id: 'vnpay:999',
      }),
    )
  })

  it.each([
    ['already_processed', '02'],
    ['already_paid', '02'],
    ['not_found', '01'],
    ['amount_mismatch', '04'],
    ['paid_after_cancel', '00'],
  ])('kết quả %s → RspCode %s', async (result, code) => {
    rpc.mockResolvedValue({ data: result, error: null })
    expect((await (await GET(ipn(ok))).json()).RspCode).toBe(code)
  })

  it('giao dịch thất bại: ghi nhận lỗi, không đánh dấu đã thanh toán', async () => {
    rpc.mockResolvedValue({ data: null, error: null })
    const res = await GET(ipn({ ...ok, vnp_ResponseCode: '24', vnp_TransactionStatus: '02' }))
    expect((await res.json()).RspCode).toBe('00')
    expect(rpc).toHaveBeenCalledWith('record_payment_failure', expect.anything())
    expect(rpc).not.toHaveBeenCalledWith('mark_order_paid', expect.anything())
  })

  it('lỗi database: 99 để VNPay gọi lại', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'boom' } })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect((await (await GET(ipn(ok))).json()).RspCode).toBe('99')
  })
})
