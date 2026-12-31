import { useState, useTransition, type FormEvent } from "react";
import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { isValidEmail } from "@shared/lib/validation";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { PasswordInput } from "@/components/auth/password-input";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { useMessages } from "@/i18n/messages";

// Đăng nhập (docs/spec.md, "Tài khoản người dùng"): email + mật khẩu, hoặc Google / Facebook. Kiểm tra khi bấm gửi, lỗi hiện dưới ô và giữ nguyên giá trị đã nhập.

const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

function EmailLogin() {
  const t = useMessages();
  const { signIn } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<"email" | "password">((data) => {
    const found: FieldErrors<"email" | "password"> = {};
    const email = text(data, "email");
    if (!email) found.email = t.auth.emailMissing;
    else if (!isValidEmail(email)) found.email = t.validation.email;
    if (!String(data.get("password") ?? "")) found.password = t.auth.passwordMissing;
    return found;
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await signIn(text(data, "email"), String(data.get("password")));
      setNotice(toAuthNotice(result));
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={(event) => recheck(event.currentTarget)} className="flex flex-col gap-4">
      <FormField id="login-email" label="Email" error={errors.email}>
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
      <FormField
        id="login-password"
        label={t.common.password}
        error={errors.password}
        action={
          <Link to={ROUTES.forgotPassword} className="text-sm underline underline-offset-2">
            {t.auth.forgot}
          </Link>
        }
      >
        {(props) => (
          <PasswordInput {...props} name="password" autoComplete="current-password" className={inputClass(errors.password)} />
        )}
      </FormField>
      <button type="submit" disabled={pending} className="btn-primary mt-1 w-full">
        {pending ? t.auth.signingIn : t.common.signIn}
      </button>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}

export function LoginForm() {
  const t = useMessages();
  return (
    <div className="flex flex-col gap-6">
      <EmailLogin />
      <OAuthButtons divider={t.auth.orContinueWith} />
    </div>
  );
}
