"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent, type MouseEvent } from "react";

import { useMessages } from "#i18n";
import { AuthDivider, OAuthButtons } from "@/components/auth/oauth-buttons";
import { PasswordInput } from "@/components/auth/password-input";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { ROUTES } from "@/constants/routes";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { cx } from "@/lib/format";
import { isValidEmail, isValidPhone, normalizePhone, OTP_LENGTH } from "@/lib/validation";

// Đăng nhập (docs/spec.md, "Tài khoản người dùng"): email + mật khẩu, hoặc số điện thoại + mã OTP qua SMS,
// hoặc Google / Facebook. Kiểm tra khi bấm gửi, lỗi hiện dưới ô và giữ nguyên giá trị đã nhập.

type Method = "email" | "phone";

const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

function EmailLogin() {
  const t = useMessages();
  const { signInWithPassword } = useAuth();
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
      const result = await signInWithPassword(text(data, "email"), String(data.get("password")));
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
          <Link href={ROUTES.forgotPassword} className="text-sm underline underline-offset-2">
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

function PhoneLogin() {
  const t = useMessages();
  const { sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<"phone" | "code">((data) => {
    const found: FieldErrors<"phone" | "code"> = {};
    const phone = text(data, "phone");
    if (!phone) found.phone = t.auth.phoneMissing;
    else if (!isValidPhone(phone)) found.phone = t.validation.phone;
    const code = text(data, "code");
    if (!code) found.code = t.auth.otpMissing;
    else if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code)) found.code = t.auth.otpInvalid(OTP_LENGTH);
    return found;
  });

  function onSendCode(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    setNotice(null);
    if (!form || !check(form, ["phone"])) return;
    const phone = normalizePhone(text(new FormData(form), "phone"));
    startTransition(async () => {
      const result = await sendPhoneOtp(phone);
      setNotice(toAuthNotice(result));
      // Gửi được mã: chuyển con trỏ sang ô nhập mã.
      if (result.ok) (form.elements.namedItem("code") as HTMLInputElement | null)?.focus();
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await verifyPhoneOtp(normalizePhone(text(data, "phone")), text(data, "code"));
      setNotice(toAuthNotice(result));
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={(event) => recheck(event.currentTarget)} className="flex flex-col gap-4">
      <FormField id="login-phone" label={t.common.phone} error={errors.phone}>
        {(props) => (
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <input
              {...props}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0901 234 567"
              className={inputClass(errors.phone)}
            />
            <button type="button" disabled={pending} onClick={onSendCode} className="btn-secondary min-h-12 px-4 disabled:opacity-60">
              {t.auth.sendCode}
            </button>
          </div>
        )}
      </FormField>
      <FormField id="login-code" label={t.auth.otp} hint={t.auth.otpHint(OTP_LENGTH)} error={errors.code}>
        {(props) => (
          <input
            {...props}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            className={cx(inputClass(errors.code), "tabular font-mono tracking-[0.4em]")}
          />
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
  const [method, setMethod] = useState<Method>("email");
  const methods: Array<{ id: Method; label: string }> = [
    { id: "email", label: "Email" },
    { id: "phone", label: t.common.phone },
  ];

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="grid grid-cols-2 border border-ink">
        <legend className="sr-only">{t.auth.signInWith}</legend>
        {methods.map(({ id, label }) => (
          <label
            key={id}
            className="flex min-h-11 cursor-pointer items-center justify-center text-sm font-semibold not-first:border-l not-first:border-ink hover:bg-cell has-checked:bg-ink has-checked:text-white has-checked:hover:bg-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-accent"
          >
            <input
              type="radio"
              name="login-method"
              value={id}
              checked={method === id}
              onChange={() => setMethod(id)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>

      {method === "email" ? <EmailLogin /> : <PhoneLogin />}

      <AuthDivider>{t.auth.orContinueWith}</AuthDivider>
      <OAuthButtons />
    </div>
  );
}
