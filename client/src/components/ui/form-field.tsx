import type { ReactNode } from "react";

import { cx } from "@shared/lib/format";

// Ô nhập có nhãn, gợi ý và lỗi ngay dưới ô. Lỗi và gợi ý gắn vào ô qua aria-describedby.

export interface FieldControlProps {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}

export function FormField({
  id,
  label,
  error,
  hint,
  action,
  children,
}: {
  id: string;
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  /** Nội dung bên phải nhãn, ví dụ link "Quên mật khẩu?". */
  action?: ReactNode;
  children: (props: FieldControlProps) => ReactNode;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {action}
      </div>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-sold">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass = (error?: string) =>
  cx("min-h-12 w-full border bg-cell px-3 text-base", error ? "border-sold border-2" : "border-rule");
