import type { ReactNode } from "react";

import { SITE } from "@shared/constants/site";
import { useMessages } from "@/i18n/messages";

// Khung trang tài khoản (đăng nhập, đăng ký, quên mật khẩu). Trang khách cần làm nhanh nên trang trí ít:
// form một cột bên trái; trên máy tính có thêm ô tối bên phải với chữ pixel lớn và lợi ích của tài khoản.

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
  const t = useMessages();
  /** Chỉ ghi những gì tài khoản làm được thật; thêm tính năng mới thì thêm dòng ở đây. */
  const benefits = [t.auth.benefitOrders, t.auth.benefitTracking];

  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <section aria-labelledby="auth-title" className="flex justify-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="flex w-full max-w-[26rem] flex-col gap-6">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs text-mute">
              <span aria-hidden="true" className="tick" />
              {t.auth.accountAt}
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
        aria-label={t.auth.benefits}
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
          <p className="font-semibold">{t.auth.benefitsTitle}</p>
          <ul className="mt-3 flex flex-col gap-2.5 text-sm text-[#d6d6d6]">
            {benefits.map((benefit) => (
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
