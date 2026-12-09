import { describe, expect, it } from 'vitest'
import { buildPaymentUrl, hmac512, signData, verifyReturn, vnpDate } from '@/lib/payments/vnpay'

const SECRET = 'TESTSECRET123'

/** Tạo tham số giống VNPay gửi về, có chữ ký hợp lệ. */
function signed(params: Record<string, string>, secret = SECRET) {
  return { ...params, vnp_SecureHash: hmac512(signData(params), secret) }
}

const paid = {
  vnp_Amount: '348000000',
  vnp_BankCode: 'NCB',
  vnp_OrderInfo: 'Thanh toan don hang CV-261209-00001',
  vnp_ResponseCode: '00',
  vnp_TmnCode: 'DEMO',
  vnp_TransactionNo: '14123456',
  vnp_TransactionStatus: '00',
  vnp_TxnRef: 'CV-261209-00001',
}

describe('signData', () => {
  it('sắp xếp theo tên tham số và mã hóa khoảng trắng thành +', () => {
    expect(signData({ b: 'x y', a: 'Thanh toán' })).toBe('a=Thanh+to%C3%A1n&b=x+y')
  })
})

describe('vnpDate', () => {
  it('đổi sang giờ Việt Nam (UTC+7), dạng yyyyMMddHHmmss', () => {
    expect(vnpDate(new Date('2026-12-09T17:30:05Z'))).toBe('20261210003005')
  })
})

describe('buildPaymentUrl', () => {
  const url = new URL(
    buildPaymentUrl({
      orderCode: 'CV-261209-00001',
      amount: 3_480_000,
      ipAddr: '1.2.3.4',
      returnUrl: 'https://shop.test/checkout/result',
      now: new Date('2026-12-09T02:00:00Z'),
      tmnCode: 'DEMO',
      hashSecret: SECRET,
      paymentUrl: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
    }),
  )

  it('nhân số tiền với 100 và hết hạn sau 30 phút', () => {
    expect(url.searchParams.get('vnp_Amount')).toBe('348000000')
    expect(url.searchParams.get('vnp_CreateDate')).toBe('20261209090000')
    expect(url.searchParams.get('vnp_ExpireDate')).toBe('20261209093000')
    expect(url.searchParams.get('vnp_TxnRef')).toBe('CV-261209-00001')
  })

  it('chữ ký kiểm lại được bằng verifyReturn', () => {
    expect(verifyReturn(url.searchParams, SECRET).valid).toBe(true)
  })
})

describe('verifyReturn', () => {
  it('chấp nhận chữ ký đúng và đọc kết quả', () => {
    const r = verifyReturn(signed(paid), SECRET)
    expect(r).toMatchObject({
      valid: true,
      success: true,
      orderCode: 'CV-261209-00001',
      amount: 3_480_000,
      transactionNo: '14123456',
    })
  })

  it('bỏ qua vnp_SecureHashType khi ký và nhận chữ ký viết hoa', () => {
    const p = signed(paid)
    const r = verifyReturn(
      { ...p, vnp_SecureHash: p.vnp_SecureHash.toUpperCase(), vnp_SecureHashType: 'HmacSHA512' },
      SECRET,
    )
    expect(r.valid).toBe(true)
  })

  it('từ chối khi số tiền bị sửa', () => {
    expect(verifyReturn({ ...signed(paid), vnp_Amount: '100' }, SECRET).valid).toBe(false)
  })

  it('từ chối khi ký bằng secret khác hoặc chưa cấu hình secret', () => {
    expect(verifyReturn(signed(paid, 'OTHER'), SECRET).valid).toBe(false)
    expect(verifyReturn(signed(paid, ''), '').valid).toBe(false)
  })

  it('giao dịch thất bại: chữ ký đúng nhưng success = false', () => {
    const r = verifyReturn(
      signed({ ...paid, vnp_ResponseCode: '24', vnp_TransactionStatus: '02' }),
      SECRET,
    )
    expect(r.valid).toBe(true)
    expect(r.success).toBe(false)
  })
})
