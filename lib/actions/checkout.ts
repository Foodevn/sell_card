'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getCart } from '@/lib/cart'
import { orderEmail, sendEmail } from '@/lib/email'
import { SITE_URL } from '@/lib/env'
import { errorMessage, type ActionState } from '@/lib/errors'
import { specLabel } from '@/lib/format'
import { buildPaymentUrl, vnpayConfigured } from '@/lib/payments/vnpay'
import { vietqrConfigured } from '@/lib/payments/vietqr'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import {
  estimateWeight,
  ghnConfigured,
  ghnDistricts,
  ghnProvinces,
  ghnWards,
  shippingFee,
} from '@/lib/shipping/ghn'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { verifyTurnstile } from '@/lib/turnstile'
import type { OrderStatus, PaymentMethod } from '@/lib/types'
import { checkoutSchema, toAddressRow } from '@/lib/validators'

/** Phí ship cho giỏ hiện tại tới địa chỉ đã chọn (tính ở server, không tin số từ trình duyệt). */
export async function quoteShipping(input: {
  districtId?: number | null
  wardCode?: string | null
}) {
  const cart = await getCart()
  try {
    return await shippingFee({
      districtId: input.districtId,
      wardCode: input.wardCode,
      weight: estimateWeight(cart.lines),
      insuranceValue: cart.subtotal,
    })
  } catch {
    return { fee: Number(process.env.SHIPPING_FLAT_FEE ?? 30000), source: 'flat' as const }
  }
}

export async function ghnLocations(level: 'province' | 'district' | 'ward', parentId?: number) {
  if (!ghnConfigured()) return []
  try {
    if (level === 'province')
      return (await ghnProvinces()).map((p) => ({ value: String(p.id), label: p.name }))
    if (level === 'district')
      return (await ghnDistricts(parentId!)).map((d) => ({ value: String(d.id), label: d.name }))
    return (await ghnWards(parentId!)).map((w) => ({ value: w.code, label: w.name }))
  } catch {
    return []
  }
}

export async function previewCoupon(
  code: string,
): Promise<{ ok: boolean; discount?: number; message?: string }> {
  const cart = await getCart()
  if (!code.trim()) return { ok: false, message: 'Nhập mã giảm giá' }
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('preview_coupon', {
    p_code: code,
    p_subtotal: cart.subtotal,
  })
  if (error) return { ok: false, message: errorMessage(error) }
  return { ok: true, discount: Number(data) }
}

export async function placeOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }
  const input = parsed.data

  const h = await headers()
  const ip = clientIp(h)
  if (!rateLimit(`order:${ip}`, 10, 10 * 60_000)) {
    return { ok: false, message: 'Bạn đặt hàng quá nhiều lần, vui lòng thử lại sau ít phút.' }
  }
  if (!(await verifyTurnstile(formData.get('cf-turnstile-response') as string | null, ip))) {
    return { ok: false, message: 'Không xác minh được bạn không phải bot, vui lòng thử lại.' }
  }
  if (input.payment_method === 'vnpay' && !vnpayConfigured())
    return { ok: false, message: 'VNPay chưa sẵn sàng.' }
  if (input.payment_method === 'vietqr' && !vietqrConfigured())
    return { ok: false, message: 'Chuyển khoản chưa sẵn sàng.' }

  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  const cart = await getCart()
  if (!user || cart.lines.length === 0) return { ok: false, message: errorMessage('CART_EMPTY') }

  const { fee } = await quoteShipping({ districtId: input.district_id, wardCode: input.ward_code })
  const address = toAddressRow(input)
  const email = input.email || user.email || null

  const { data, error } = await createAdminClient().rpc('place_order', {
    p_user_id: user.id,
    p_email: email ?? '',
    p_address: address,
    p_payment_method: input.payment_method,
    p_shipping_fee: fee,
    p_coupon_code: input.coupon_code || undefined,
    p_note: input.note || undefined,
  })
  if (error) return { ok: false, message: errorMessage(error) }
  const order = data as { id: string; code: string; total: number; status: OrderStatus }

  if (input.save_address && !user.isAnonymous) {
    const { count } = await supabase.from('addresses').select('id', { count: 'exact', head: true })
    await supabase.from('addresses').insert({ ...address, user_id: user.id, is_default: !count })
  }

  if (email) {
    after(() =>
      sendEmail(
        email,
        `Đơn hàng ${order.code}`,
        orderEmail({
          code: order.code,
          status: order.status,
          total: order.total,
          payment_method: input.payment_method as PaymentMethod,
          items: cart.lines.map((l) => ({
            name: l.name,
            meta: specLabel(l.meta),
            qty: l.qty,
            line_total: l.unitPrice * l.qty,
          })),
        }),
      ),
    )
  }

  if (input.payment_method === 'vnpay') {
    redirect(
      buildPaymentUrl({
        orderCode: order.code,
        amount: order.total,
        ipAddr: ip,
        returnUrl: `${SITE_URL}/checkout/result`,
      }),
    )
  }
  redirect(`/checkout/result?code=${encodeURIComponent(order.code)}`)
}
