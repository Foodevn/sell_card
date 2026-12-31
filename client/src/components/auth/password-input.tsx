import { useState, type InputHTMLAttributes } from "react";

import { cx } from "@shared/lib/format";
import { useMessages } from "@/i18n/messages";

/** Ô mật khẩu có nút Hiện / Ẩn (gõ trên điện thoại dễ sai, cần xem lại được). */
export function PasswordInput({ className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const t = useMessages();
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={cx(className, "pr-16")} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? t.auth.hidePassword : t.auth.showPassword}
        className="absolute inset-y-px right-px min-w-14 px-3 font-mono text-xs underline underline-offset-2 hover:bg-ground focus-visible:-outline-offset-2"
      >
        {visible ? t.auth.hide : t.auth.show}
      </button>
    </div>
  );
}
