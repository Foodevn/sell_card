// Mã QR chuyển khoản theo chuẩn VietQR (ảnh do img.vietqr.io tạo).
// Nội dung chuyển khoản = mã đơn để nhân viên đối soát (sau này tự động qua SePay/Casso).

export function vietqrConfigured() {
  return Boolean(process.env.VIETQR_BANK_ID && process.env.VIETQR_ACCOUNT_NO)
}

export function vietqrInfo(orderCode: string, amount: number) {
  const bank = process.env.VIETQR_BANK_ID ?? ''
  const account = process.env.VIETQR_ACCOUNT_NO ?? ''
  const name = process.env.VIETQR_ACCOUNT_NAME ?? ''
  const params = new URLSearchParams({
    amount: String(amount),
    addInfo: orderCode,
    accountName: name,
  })
  return {
    bank,
    account,
    name,
    content: orderCode,
    imageUrl: `https://img.vietqr.io/image/${encodeURIComponent(bank)}-${encodeURIComponent(account)}-compact2.png?${params}`,
  }
}
