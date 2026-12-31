"use client";

import { useMessages } from "#i18n";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/i18n/config";
import { cx } from "@/lib/format";

/** Tên viết bằng chính ngôn ngữ đó, để người không đọc được ngôn ngữ đang hiện vẫn tìm thấy. */
const NAMES: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };

const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/** Nhớ lựa chọn trong cookie rồi tải lại trang: proxy (src/proxy.ts) đọc cookie và mở bản đúng ngôn ngữ. */
function switchTo(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
  window.location.reload();
}

/** Nút đổi ngôn ngữ trên header: VI | EN, ngôn ngữ đang xem có gạch cam. `className` quyết định viền và lúc nào hiện. */
export function LanguageSwitch({ className }: { className?: string }) {
  const t = useMessages();

  return (
    <div role="group" aria-label={t.languageSwitch} className={cx("flex-none items-stretch font-mono text-sm", className)}>
      {LOCALES.map((locale) => {
        const active = locale === t.locale;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            title={NAMES[locale]}
            aria-pressed={active}
            onClick={() => {
              if (!active) switchTo(locale);
            }}
            className={cx(
              "min-w-10 px-2 uppercase focus-visible:-outline-offset-2",
              active ? "font-semibold shadow-[inset_0_-3px_0_var(--color-accent)]" : "opacity-70 hover:opacity-100",
            )}
          >
            <span aria-hidden="true">{locale}</span>
            <span className="sr-only">{NAMES[locale]}</span>
          </button>
        );
      })}
    </div>
  );
}
