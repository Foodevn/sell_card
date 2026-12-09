import { NextResponse, type NextRequest } from 'next/server'
import { verifyReturn } from '@/lib/payments/vnpay'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * IPN của VNPay (VNPay gọi GET từ server của họ).
 * Chỉ ở đây đơn mới được đánh dấu đã thanh toán, sau khi kiểm tra chữ ký và số tiền.
 * Mã trả về theo tài liệu VNPay: 00 ok, 01 không có đơn, 02 đã xác nhận, 04 sai số tiền, 97 sai chữ ký, 99 lỗi khác.
 */
export async function GET(request: NextRequest) {
  const result = verifyReturn(request.nextUrl.searchParams)
  if (!result.valid) return NextResponse.json({ RspCode: '97', Message: 'Invalid signature' })

  const admin = createAdminClient()
  try {
    if (!result.success) {
      await admin.rpc('record_payment_failure', {
        p_code: result.orderCode,
        p_provider: 'vnpay',
        p_txn_id: `vnpay:${result.transactionNo || result.orderCode}:${result.responseCode}`,
        p_amount: result.amount,
        p_raw: result.raw,
      })
      return NextResponse.json({ RspCode: '00', Message: 'Confirm Success' })
    }

    const { data, error } = await admin.rpc('mark_order_paid', {
      p_code: result.orderCode,
      p_provider: 'vnpay',
      p_txn_id: `vnpay:${result.transactionNo}`,
      p_amount: result.amount,
      p_raw: result.raw,
    })
    if (error) throw error
    switch (data) {
      case 'ok':
      case 'paid_after_cancel':
        return NextResponse.json({ RspCode: '00', Message: 'Confirm Success' })
      case 'already_processed':
      case 'already_paid':
        return NextResponse.json({ RspCode: '02', Message: 'Order already confirmed' })
      case 'not_found':
        return NextResponse.json({ RspCode: '01', Message: 'Order not found' })
      case 'amount_mismatch':
        return NextResponse.json({ RspCode: '04', Message: 'Invalid amount' })
      default:
        return NextResponse.json({ RspCode: '99', Message: 'Unknown error' })
    }
  } catch (e) {
    console.error('[vnpay ipn]', e)
    return NextResponse.json({ RspCode: '99', Message: 'Unknown error' })
  }
}
