import 'server-only'

import { SHOP_NAME, SITE_URL } from '@/lib/env'
import { formatVND, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from '@/lib/format'
import type { OrderStatus, PaymentMethod } from '@/lib/types'

// Gửi email qua Resend (https://resend.com/docs/api-reference/emails/send-email).
// Chưa có RESEND_API_KEY thì chỉ ghi log.
export async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.info(`[email] (chưa cấu hình Resend) → ${to}: ${subject}`)
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? `${SHOP_NAME} <no-reply@example.com>`,
      to,
      subject,
      html,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) console.error('[email] Resend lỗi', res.status, await res.text())
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function orderEmail(order: {
  code: string
  status: OrderStatus
  total: number
  payment_method: PaymentMethod
  items: { name: string; meta: string; qty: number; line_total: number }[]
}) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${esc(i.name)}<br><span style="font-family:monospace;font-size:12px;color:#666">${esc(i.meta)}</span></td><td style="text-align:center">${i.qty}</td><td style="text-align:right">${formatVND(i.line_total)}</td></tr>`,
    )
    .join('')
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111">
  <p style="font-family:monospace;font-size:12px;letter-spacing:1px">${esc(SHOP_NAME.toUpperCase())} · ĐƠN ${esc(order.code)}</p>
  <h2 style="margin:8px 0">${esc(ORDER_STATUS_LABEL[order.status])}</h2>
  <p>Cảm ơn bạn đã đặt hàng. Thanh toán: ${esc(PAYMENT_METHOD_LABEL[order.payment_method])}.</p>
  <table style="width:100%;border-collapse:collapse;border-top:1px solid #111">${rows}</table>
  <p style="text-align:right;font-size:18px;border-top:1px solid #111;padding-top:8px"><b>${formatVND(order.total)}</b></p>
  <p><a href="${SITE_URL}/track/${encodeURIComponent(order.code)}" style="color:#FF6B1A">Theo dõi đơn hàng</a></p>
</div>`
}
