"use client";

import { useState, useTransition, type FormEvent } from "react";

import { useMessages } from "#i18n";
import { AuthDivider, OAuthButtons } from "@/components/auth/oauth-buttons";
import { PasswordInput } from "@/components/auth/password-input";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import type { Messages } from "@/i18n/types";
import { isValidEmail, isValidPhone, normalizePhone, PASSWORD_MIN_LENGTH } from "@/lib/validation";

// Đăng ký: ít ô nhất có thể (họ tên, email, mật khẩu); số điện thoại không bắt buộc, dùng để shipper liên hệ.
// Kiểm tra khi bấm gửi, lỗi hiện dưới ô và giữ nguyên giá trị đã nhập.

type Field = "fullName" | "email" | "phone" | "password" | "terms";

const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

function validate(data: FormData, { auth, validation }: Messages): FieldErrors<Field> {
  const found: FieldErrors<Field> = {};
  if (!text(data, "fullName")) found.fullName = auth.fullNameMissing;
  const email = text(data, "email");
  if (!email) found.email = auth.emailMissing;
  else if (!isValidEmail(email)) found.email = validation.email;
  const phone = text(data, "phone");
  if (phone && !isValidPhone(phone)) found.phone = validation.phone;
  const password = String(data.get("password") ?? "");
  if (!password) found.password = auth.passwordCreate;
  else if (password.length < PASSWORD_MIN_LENGTH) found.password = auth.passwordShort(PASSWORD_MIN_LENGTH);
  if (!data.get("terms")) found.terms = auth.termsMissing;
  return found;
}

export function SignupForm() {
  const t = useMessages();
  const { signUp } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<Field>((data) => validate(data, t));

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const data = new FormData(form);
    const phone = text(data, "phone");
    startTransition(async () => {
      const result = await signUp({
        fullName: text(data, "fullName"),
        email: text(data, "email"),
        phone: phone ? normalizePhone(phone) : undefined,
        password: String(data.get("password")),
        marketing: data.get("marketing") !== null,
      });
      setNotice(toAuthNotice(result));
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <form noValidate onSubmit={onSubmit} onChange={(event) => recheck(event.currentTarget)} className="flex flex-col gap-4">
        <FormField id="signup-name" label={t.common.fullName} error={errors.fullName}>
          {(props) => <input {...props} name="fullName" autoComplete="name" className={inputClass(errors.fullName)} />}
        </FormField>
        <FormField id="signup-email" label="Email" error={errors.email}>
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
          id="signup-phone"
          label={t.auth.phoneOptional}
          hint={t.auth.phoneHint}
          error={errors.phone}
        >
          {(props) => (
            <input {...props} name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputClass(errors.phone)} />
          )}
        </FormField>
        <FormField
          id="signup-password"
          label={t.common.password}
          hint={t.auth.passwordHint(PASSWORD_MIN_LENGTH)}
          error={errors.password}
        >
          {(props) => (
            <PasswordInput {...props} name="password" autoComplete="new-password" className={inputClass(errors.password)} />
          )}
        </FormField>

        <div className="flex flex-col gap-1">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
            <input
              name="terms"
              type="checkbox"
              aria-invalid={Boolean(errors.terms)}
              aria-describedby={errors.terms ? "signup-terms-error" : undefined}
              className="mt-0.5 size-[18px] flex-none accent-ink"
            />
            <span>{t.auth.terms}</span>
          </label>
          {errors.terms && (
            <p id="signup-terms-error" className="pl-[30px] text-sm font-medium text-sold">
              {errors.terms}
            </p>
          )}
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
            <input name="marketing" type="checkbox" className="mt-0.5 size-[18px] flex-none accent-ink" />
            <span>{t.auth.marketing}</span>
          </label>
        </div>

        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? t.auth.creating : t.auth.createAccount}
        </button>
        <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
      </form>

      <AuthDivider>{t.auth.orSignUpWith}</AuthDivider>
      <OAuthButtons />
    </div>
  );
}
