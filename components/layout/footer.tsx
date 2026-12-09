import Link from 'next/link'
import { SHOP_NAME, SUPPORT } from '@/lib/env'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink bg-ink text-white">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <p className="font-display text-lg uppercase">{SHOP_NAME}</p>
          <p className="mt-2 text-sm text-white/70">
            Thẻ bài sưu tầm chính hãng. Ảnh chụp thật từng lá, đóng gói bảo vệ bằng sleeve,
            toploader và hộp cứng.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-white/50">Chính sách</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/policies/doi-tra" className="hover:underline">
                Đổi trả và hoàn tiền
              </Link>
            </li>
            <li>
              <Link href="/policies/van-chuyen" className="hover:underline">
                Vận chuyển và đóng gói
              </Link>
            </li>
            <li>
              <Link href="/policies/thanh-toan" className="hover:underline">
                Thanh toán
              </Link>
            </li>
            <li>
              <Link href="/policies/bao-mat" className="hover:underline">
                Bảo mật thông tin
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-white/50">Hỗ trợ</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/track" className="hover:underline">
                Tra cứu đơn hàng
              </Link>
            </li>
            {SUPPORT.zalo && (
              <li>
                <a href={SUPPORT.zalo} className="hover:underline" target="_blank" rel="noreferrer">
                  Chat Zalo
                </a>
              </li>
            )}
            {SUPPORT.messenger && (
              <li>
                <a
                  href={SUPPORT.messenger}
                  className="hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  Chat Messenger
                </a>
              </li>
            )}
          </ul>
        </div>
        <div className="space-y-2 text-sm text-white/70">
          <p className="font-mono text-xs uppercase tracking-wider text-white/50">Cam kết</p>
          <p>✓ Hàng chính hãng, nguồn nhập rõ ràng</p>
          <p>✓ Đóng gói bảo vệ cho mọi đơn</p>
          <p>✓ Đổi trả trong 7 ngày nếu sai mô tả</p>
        </div>
      </div>
      <div className="border-t border-white/15 px-4 py-4 text-center text-xs text-white/50">
        © {SHOP_NAME}. Tên và hình ảnh thẻ bài thuộc về chủ sở hữu bản quyền tương ứng; chỉ dùng để
        mô tả sản phẩm.
      </div>
    </footer>
  )
}
