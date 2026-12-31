import { useState, useTransition, type FormEvent } from "react";
import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import type { Messages } from "@shared/i18n/types";
import { PASSWORD_MIN_LENGTH } from "@shared/lib/validation";
import { PasswordInput } from "@/components/auth/password-input";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { useMessages } from "@/i18n/messages";

// Trang /reset-password: đặt mật khẩu mới bằng mã trong link email.

type Field = "password" | "confirm";

function validate(data: FormData, { auth }: Messages): FieldErrors<Field> {
  const found: FieldErrors<Field> = {};
  const password = String(data.get("password") ?? "");
  if (!password) found.password = auth.newPasswordMissing;
  else if (password.length < PASSWORD_MIN_LENGTH) found.password = auth.passwordShort(PASSWORD_MIN_LENGTH);
  const confirm = String(data.get("confirm") ?? "");
  if (!confirm) found.confirm = auth.confirmMissing;
  else if (password && confirm !== password) found.confirm = auth.confirmMismatch;
  return found;
}

export function ResetPasswordForm({ token, email }: { token: string; email: string | null }) {
  const t = useMessages();
  const { resetPassword } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<Field>((data) => validate(data, t));

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const password = String(new FormData(form).get("password"));
    startTransition(async () => {
      const result = await resetPassword(token, password);
      setNotice(toAuthNotice(result));
      setDone(result.ok);
    });
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <FormNotice message={notice?.message ?? t.auth.passwordSaved} tone="success" />
        <div className="flex flex-wrap gap-3">
          <Link to={ROUTES.cards} className="btn-primary">
            {t.common.continueShopping}
          </Link>
          <Link to={ROUTES.accountOrders} className="btn-secondary">
            {t.common.myOrders}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={(event) => recheck(event.currentTarget)} className="flex flex-col gap-4">
      {email && (
        <p className="text-sm">
          {t.auth.account} <span className="font-mono break-all">{email}</span>
        </p>
      )}
      {/* Ô ẩn để trình quản lý mật khẩu biết lưu mật khẩu mới cho tài khoản nào. */}
      {email && <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />}
      <FormField id="reset-password" label={t.auth.newPassword} hint={t.auth.passwordHint(PASSWORD_MIN_LENGTH)} error={errors.password}>
        {(props) => (
          <PasswordInput {...props} name="password" autoComplete="new-password" className={inputClass(errors.password)} />
        )}
      </FormField>
      <FormField id="reset-confirm" label={t.auth.confirmPassword} error={errors.confirm}>
        {(props) => <PasswordInput {...props} name="confirm" autoComplete="new-password" className={inputClass(errors.confirm)} />}
      </FormField>
      <button type="submit" disabled={pending} className="btn-primary mt-1 w-full">
        {pending ? t.auth.saving : t.auth.savePassword}
      </button>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}
