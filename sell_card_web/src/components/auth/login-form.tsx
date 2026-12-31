"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent, type MouseEvent } from "react";

import { AuthDivider, OAuthButtons } from "@/components/auth/oauth-buttons";
import { PasswordInput } from "@/components/auth/password-input";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { ROUTES } from "@/constants/routes";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { cx } from "@/lib/format";
import type { AuthScope } from "@/lib/supabase/config";
import { EMAIL_ERROR, isValidEmail, isValidPhone, normalizePhone, OTP_LENGTH, PHONE_ERROR } from "@/lib/validation";

// Đăng nhập (docs/spec.md, "Tài khoản người dùng"): email + mật khẩu, hoặc số điện thoại + mã OTP qua SMS,
// hoặc Google / Facebook. Kiểm tra khi bấm gửi, lỗi hiện dưới ô và giữ nguyên giá trị đã nhập.

type Method = "email" | "phone";

const METHODS: Array<{ id: Method; label: string }> = [
  { id: "email", label: "Email" },
  { id: "phone", label: "Số điện thoại" },
];

const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

/** Email + mật khẩu. Dùng ở /login (scope "shop") và /admin/login (scope "admin"): hai phiên riêng. */
export function EmailLogin({ scope }: { scope: AuthScope }) {
  const { signInWithPassword } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<"email" | "password">((data) => {
    const found: FieldErrors<"email" | "password"> = {};
    const email = text(data, "email");
    if (!email) found.email = "Nhập email.";
    else if (!isValidEmail(email)) found.email = EMAIL_ERROR;
    if (!String(data.get("password") ?? "")) found.password = "Nhập mật khẩu.";
    return found;
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await signInWithPassword(text(data, "email"), String(data.get("password")), scope);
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
        label="Mật khẩu"
        error={errors.password}
        action={
          <Link href={ROUTES.forgotPassword} className="text-sm underline underline-offset-2">
            Quên mật khẩu?
          </Link>
        }
      >
        {(props) => (
          <PasswordInput {...props} name="password" autoComplete="current-password" className={inputClass(errors.password)} />
        )}
      </FormField>
      <button type="submit" disabled={pending} className="btn-primary mt-1 w-full">
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}

function PhoneLogin() {
  const { sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation<"phone" | "code">((data) => {
    const found: FieldErrors<"phone" | "code"> = {};
    const phone = text(data, "phone");
    if (!phone) found.phone = "Nhập số điện thoại.";
    else if (!isValidPhone(phone)) found.phone = PHONE_ERROR;
    const code = text(data, "code");
    if (!code) found.code = "Nhập mã OTP trong tin nhắn.";
    else if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code)) found.code = `Mã OTP gồm ${OTP_LENGTH} chữ số.`;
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
      <FormField id="login-phone" label="Số điện thoại" error={errors.phone}>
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
              Gửi mã
            </button>
          </div>
        )}
      </FormField>
      <FormField id="login-code" label="Mã OTP" hint={`Bấm "Gửi mã", mã ${OTP_LENGTH} chữ số sẽ gửi qua SMS.`} error={errors.code}>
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
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}

export function LoginForm() {
  const [method, setMethod] = useState<Method>("email");

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="grid grid-cols-2 border border-ink">
        <legend className="sr-only">Đăng nhập bằng</legend>
        {METHODS.map(({ id, label }) => (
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

      {method === "email" ? <EmailLogin scope="shop" /> : <PhoneLogin />}

      <AuthDivider>hoặc tiếp tục với</AuthDivider>
      <OAuthButtons />
    </div>
  );
}
