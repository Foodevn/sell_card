import { useState } from "react";

import { cx } from "@shared/lib/format";
import { useMessages } from "@/i18n/messages";

/** Nút sao chép một đoạn chữ (mã đơn, mã vận đơn). Báo "Đã chép" trong 2 giây. */
export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const t = useMessages();
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className={cx("inline-flex min-h-8 items-center px-2 font-mono text-xs underline underline-offset-2 hover:bg-cell", className)}
    >
      <span aria-live="polite">{copied ? t.copy.copied : t.copy.copy}</span>
      <span className="sr-only"> {label}</span>
    </button>
  );
}
