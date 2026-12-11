import type { ReactNode } from "react";

import { SITE } from "@/constants/site";

// Khung trang tài khoản (đăng nhập, đăng ký, quên mật khẩu). Trang khách cần làm nhanh nên trang trí ít:
// form một cột bên trái; trên máy tính có thêm ô tối bên phải với chữ pixel lớn và lợi ích của tài khoản.

/** Tính năng tài khoản theo docs/spec.md ("Tài khoản người dùng", "Mua hàng"). */
const BENEFITS = [
  "Theo dõi đơn hàng và vận đơn GHN, GHTK, Viettel Post",
  "Lưu sổ địa chỉ để thanh toán nhanh hơn",
  "Wishlist, báo khi thẻ có hàng lại",
  "Bộ sưu tập: ghi lại thẻ đang có và tổng giá trị",
];

export function AuthShell({
  word,
  title,
  description,
  footer,
  children,
}: {
  /** Chữ pixel lớn ở ô bên phải: chỉ chữ Latin không dấu (font pixel thiếu dấu tiếng Việt). */
  word: string;
  title: string;
  description: ReactNode;
  /** Dòng cuối form, ví dụ "Chưa có tài khoản? Đăng ký". */
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <section aria-labelledby="auth-title" className="flex justify-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="flex w-full max-w-[26rem] flex-col gap-6">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs text-mute">
              <span aria-hidden="true" className="tick" />
              Tài khoản {SITE.name}
            </p>
            <h1 id="auth-title" className="mt-2 text-3xl leading-tight font-bold">
              {title}
            </h1>
            <p className="mt-2 text-mute">{description}</p>
          </div>
          {children}
          {footer && <p className="border-t border-rule pt-5 text-sm">{footer}</p>}
        </div>
      </section>

      <aside
        aria-label="Lợi ích khi có tài khoản"
        className="hidden flex-col justify-between gap-12 border-l border-rule bg-slab p-10 text-white lg:flex"
      >
        <p translate="no" className="font-mono text-xs text-[#bdbdbd]">
          {SITE.wordmark} · MEMBER
        </p>
        <div className="@container">
          <p aria-hidden="true" className="font-pixel text-[clamp(3rem,20cqi,8rem)] leading-[0.95] tracking-[-0.02em]">
            {word}
          </p>
        </div>
        <div>
          <p className="font-semibold">Có tài khoản, bạn có thể:</p>
          <ul className="mt-3 flex flex-col gap-2.5 text-sm text-[#d6d6d6]">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex gap-3">
                <span aria-hidden="true" className="tick mt-1.5" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
