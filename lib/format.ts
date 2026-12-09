import type { Database } from '@/lib/supabase/database.types'

type Enums = Database['public']['Enums']

const vnd = new Intl.NumberFormat('vi-VN')

/** 3450000 → "3.450.000₫" */
export function formatVND(amount: number | null | undefined) {
  if (amount === null || amount === undefined) return '—'
  return `${vnd.format(Math.round(amount))}₫`
}

export function formatDate(value: string | Date, withTime = false) {
  const d = typeof value === 'string' ? new Date(value) : value
  return d.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export const CONDITIONS: Enums['card_condition'][] = ['NM', 'LP', 'MP', 'HP', 'DMG']
export const CONDITION_LABEL: Record<Enums['card_condition'], string> = {
  NM: 'Near Mint',
  LP: 'Lightly Played',
  MP: 'Moderately Played',
  HP: 'Heavily Played',
  DMG: 'Damaged',
}

export const LANGUAGES: Enums['card_language'][] = ['EN', 'JP', 'VN', 'CN']
export const LANGUAGE_LABEL: Record<Enums['card_language'], string> = {
  EN: 'Tiếng Anh',
  JP: 'Tiếng Nhật',
  VN: 'Tiếng Việt',
  CN: 'Tiếng Trung',
}

export const FINISHES: Enums['card_finish'][] = ['normal', 'holo', 'reverse_holo']
export const FINISH_LABEL: Record<Enums['card_finish'], string> = {
  normal: 'Thường',
  holo: 'Holo',
  reverse_holo: 'Reverse holo',
}
export const FINISH_SHORT: Record<Enums['card_finish'], string> = {
  normal: '',
  holo: 'HOLO',
  reverse_holo: 'RH',
}

export const GRADERS: Enums['grader'][] = ['PSA', 'BGS', 'CGC']

/** Link tra cứu số chứng nhận trên web hãng chấm. */
export function certLookupUrl(grader: Enums['grader'], cert: string) {
  switch (grader) {
    case 'PSA':
      return `https://www.psacard.com/cert/${encodeURIComponent(cert)}`
    case 'BGS':
      return `https://www.beckett.com/grading/card-lookup?item_type=BGS&item_id=${encodeURIComponent(cert)}`
    case 'CGC':
      return `https://www.cgccards.com/certlookup/${encodeURIComponent(cert)}/`
  }
}

export const ORDER_STATUS_LABEL: Record<Enums['order_status'], string> = {
  pending_payment: 'Chờ thanh toán',
  confirmed: 'Đã xác nhận',
  paid: 'Đã thanh toán',
  packing: 'Đang đóng gói',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
  refunded: 'Đã hoàn tiền',
}

export const PAYMENT_METHOD_LABEL: Record<Enums['payment_method'], string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  vietqr: 'Chuyển khoản VietQR',
  vnpay: 'VNPay',
  momo: 'MoMo',
  zalopay: 'ZaloPay',
}

/** Nhãn thông số kiểu nhãn hãng chấm điểm: "SV08 · 238/191 · NM · JP" */
export function specLabel(parts: (string | null | undefined | false)[]) {
  return parts.filter(Boolean).join(' · ')
}
