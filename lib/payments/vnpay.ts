import { createHmac, timingSafeEqual } from 'node:crypto'

// VNPay API v2.1.0: https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html

export function vnpayConfigured() {
  return Boolean(process.env.VNPAY_TMN_CODE && process.env.VNPAY_HASH_SECRET)
}

/** Mã hóa giống code mẫu của VNPay: encodeURIComponent, khoảng trắng thành "+". */
function encode(value: string) {
  return encodeURIComponent(value).replace(/%20/g, '+')
}

/** Chuỗi ký: tham số sắp xếp theo tên, nối key=value bằng "&". */
export function signData(params: Record<string, string>) {
  return Object.keys(params)
    .sort()
    .map((k) => `${encode(k)}=${encode(params[k])}`)
    .join('&')
}

export function hmac512(data: string, secret: string) {
  return createHmac('sha512', secret).update(Buffer.from(data, 'utf-8')).digest('hex')
}

/** yyyyMMddHHmmss theo giờ Việt Nam. */
export function vnpDate(d: Date) {
  const vn = new Date(d.getTime() + 7 * 3600 * 1000)
  const p = (n: number) => String(n).padStart(2, '0')
  return (
    vn.getUTCFullYear() +
    p(vn.getUTCMonth() + 1) +
    p(vn.getUTCDate()) +
    p(vn.getUTCHours()) +
    p(vn.getUTCMinutes()) +
    p(vn.getUTCSeconds())
  )
}

export function buildPaymentUrl(input: {
  orderCode: string
  amount: number
  ipAddr: string
  returnUrl: string
  now?: Date
  expiresInMinutes?: number
  tmnCode?: string
  hashSecret?: string
  paymentUrl?: string
}) {
  const tmnCode = input.tmnCode ?? process.env.VNPAY_TMN_CODE!
  const secret = input.hashSecret ?? process.env.VNPAY_HASH_SECRET!
  const base =
    input.paymentUrl ??
    process.env.VNPAY_PAYMENT_URL ??
    'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
  const now = input.now ?? new Date()
  const params: Record<string, string> = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Amount: String(Math.round(input.amount) * 100),
    vnp_CurrCode: 'VND',
    vnp_TxnRef: input.orderCode,
    vnp_OrderInfo: `Thanh toan don hang ${input.orderCode}`,
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_ReturnUrl: input.returnUrl,
    vnp_IpAddr: input.ipAddr,
    vnp_CreateDate: vnpDate(now),
    vnp_ExpireDate: vnpDate(new Date(now.getTime() + (input.expiresInMinutes ?? 30) * 60_000)),
  }
  const data = signData(params)
  return `${base}?${data}&vnp_SecureHash=${hmac512(data, secret)}`
}

export type VnpayResult = {
  valid: boolean
  success: boolean
  orderCode: string
  amount: number
  transactionNo: string
  responseCode: string
  raw: Record<string, string>
}

/** Kiểm tra chữ ký tham số VNPay gửi về (IPN hoặc return URL). */
export function verifyReturn(
  query: URLSearchParams | Record<string, string>,
  hashSecret?: string,
): VnpayResult {
  const secret = hashSecret ?? process.env.VNPAY_HASH_SECRET ?? ''
  const entries =
    query instanceof URLSearchParams ? Array.from(query.entries()) : Object.entries(query)
  const raw: Record<string, string> = {}
  for (const [k, v] of entries) if (k.startsWith('vnp_')) raw[k] = v
  const { vnp_SecureHash: received = '', vnp_SecureHashType: _type, ...rest } = raw
  void _type
  const expected = hmac512(signData(rest), secret)
  const a = Buffer.from(received.toLowerCase())
  const b = Buffer.from(expected)
  const valid = secret.length > 0 && a.length === b.length && timingSafeEqual(a, b)
  return {
    valid,
    success: rest.vnp_ResponseCode === '00' && rest.vnp_TransactionStatus === '00',
    orderCode: rest.vnp_TxnRef ?? '',
    amount: Math.round(Number(rest.vnp_Amount ?? 0) / 100),
    transactionNo: rest.vnp_TransactionNo ?? '',
    responseCode: rest.vnp_ResponseCode ?? '',
    raw,
  }
}
