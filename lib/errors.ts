// Mã lỗi do các hàm Postgres trả về (raise exception 'CODE') → câu cho khách đọc.
const MESSAGES: Record<string, string> = {
  AUTH_REQUIRED: 'Phiên làm việc đã hết. Vui lòng tải lại trang.',
  INVALID_QTY: 'Số lượng không hợp lệ.',
  NOT_FOUND: 'Sản phẩm không còn bán.',
  OUT_OF_STOCK: 'Rất tiếc, sản phẩm vừa hết hàng hoặc đang được người khác giữ.',
  LIMIT_EXCEEDED: 'Bạn đã đạt giới hạn số lượng cho sản phẩm này.',
  HOLD_EXPIRED: 'Thời gian giữ hàng đã hết, vui lòng thêm lại vào giỏ.',
  CART_EMPTY: 'Giỏ hàng trống hoặc đã hết thời gian giữ hàng.',
  ITEM_UNAVAILABLE: 'Một sản phẩm trong giỏ không còn bán. Vui lòng kiểm tra lại giỏ hàng.',
  INVALID_ADDRESS: 'Vui lòng điền đủ họ tên, số điện thoại và địa chỉ nhận hàng.',
  PAYMENT_METHOD_UNAVAILABLE: 'Phương thức thanh toán chưa hỗ trợ.',
  COUPON_INVALID: 'Mã giảm giá không hợp lệ hoặc đã hết lượt.',
  COUPON_MIN_TOTAL: 'Đơn hàng chưa đạt giá trị tối thiểu để dùng mã này.',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này.',
  INVALID_TRANSITION: 'Không thể chuyển đơn sang trạng thái này.',
}

export function errorMessage(error: unknown): string {
  const raw =
    typeof error === 'string'
      ? error
      : error && typeof error === 'object' && 'message' in error
        ? String((error as { message: unknown }).message)
        : ''
  const code = Object.keys(MESSAGES).find((k) => raw === k || raw.startsWith(`${k}`))
  if (code) return MESSAGES[code]
  if (raw.includes('duplicate key'))
    return 'Dữ liệu bị trùng: mã, slug hoặc số chứng nhận đã tồn tại.'
  return raw || 'Đã có lỗi xảy ra, vui lòng thử lại.'
}

/** Kết quả trả về từ Server Action cho form. */
export type ActionState = { ok: boolean; message?: string } | null
