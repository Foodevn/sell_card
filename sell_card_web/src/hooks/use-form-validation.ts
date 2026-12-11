import { useState } from "react";

export type FieldErrors<F extends string> = Partial<Record<F, string>>;

/**
 * Kiểm tra form khi bấm gửi: lỗi hiện dưới từng ô, focus vào ô lỗi đầu tiên.
 * Ô đang báo lỗi được kiểm tra lại khi người dùng sửa, lỗi mất ngay khi giá trị hợp lệ.
 * `validate` trả lỗi theo đúng thứ tự các ô trên form.
 */
export function useFormValidation<F extends string>(validate: (data: FormData) => FieldErrors<F>) {
  const [errors, setErrors] = useState<FieldErrors<F>>({});

  return {
    errors,

    /** Gọi khi gửi form; `only` để kiểm tra một phần (vd. chỉ số điện thoại khi bấm "Gửi mã"). Trả về true nếu hợp lệ. */
    check(form: HTMLFormElement, only?: F[]): boolean {
      const all = validate(new FormData(form));
      const found = only
        ? (Object.fromEntries(Object.entries(all).filter(([name]) => only.includes(name as F))) as FieldErrors<F>)
        : all;
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return first === undefined;
    },

    /** Gọi trong onChange của form. */
    recheck(form: HTMLFormElement) {
      if (Object.keys(errors).length === 0) return;
      const fresh = validate(new FormData(form));
      setErrors(
        (current) =>
          Object.fromEntries(
            Object.keys(current)
              .filter((name) => fresh[name as F])
              .map((name) => [name, fresh[name as F]]),
          ) as FieldErrors<F>,
      );
    },
  };
}
