import { useState, useTransition, type FormEvent } from "react";

import { isValidEmail } from "@shared/lib/validation";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { useMessages } from "@/i18n/messages";

// Quên mật khẩu: nhập email, máy chủ gửi link đặt lại mật khẩu.
export function ForgotPasswordForm() {
  const t = useMessages();
  const { requestPasswordReset } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<"email">((data) => {
    const found: FieldErrors<"email"> = {};
    const email = String(data.get("email") ?? "").trim();
    if (!email) found.email = t.auth.emailMissingReset;
    else if (!isValidEmail(email)) found.email = t.validation.email;
    return found;
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const email = String(new FormData(form).get("email")).trim();
    startTransition(async () => {
      const result = await requestPasswordReset(email);
      setNotice(toAuthNotice(result));
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={(event) => recheck(event.currentTarget)} className="flex flex-col gap-4">
      <FormField id="reset-email" label="Email" hint={t.auth.spamHint} error={errors.email}>
        {(props) => (
          <input
            {...props}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            className={inputClass(errors.email)}
          />
        )}
      </FormField>
      <button type="submit" disabled={pending} className="btn-primary mt-1 w-full">
        {pending ? t.auth.sending : t.auth.sendResetLink}
      </button>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}
