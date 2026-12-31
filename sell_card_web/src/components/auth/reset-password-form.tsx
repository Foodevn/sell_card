"use client";

import Link from "next/link";
import { useEffect, useState, useTransition, type FormEvent } from "react";

import { PasswordInput } from "@/components/auth/password-input";
import { FormField, inputClass } from "@/components/ui/form-field";
import { FormNotice } from "@/components/ui/form-notice";
import { ROUTES } from "@/constants/routes";
import { toAuthNotice, useAuth, type AuthNotice } from "@/hooks/use-auth";
import { useFormValidation, type FieldErrors } from "@/hooks/use-form-validation";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation";

// Trang /reset-password: đặt mật khẩu mới. Cần phiên đăng nhập lấy từ link trong email
// (/auth/callback hoặc /auth/confirm đã ghi cookie; hoặc token sau dấu # với email gửi từ server).

type Field = "password" | "confirm";

function validate(data: FormData): FieldErrors<Field> {
  const found: FieldErrors<Field> = {};
  const password = String(data.get("password") ?? "");
  if (!password) found.password = "Nhập mật khẩu mới.";
  else if (password.length < PASSWORD_MIN_LENGTH) found.password = `Mật khẩu cần ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`;
  const confirm = String(data.get("confirm") ?? "");
  if (!confirm) found.confirm = "Nhập lại mật khẩu mới.";
  else if (password && confirm !== password) found.confirm = "Hai lần nhập không khớp.";
  return found;
}

export function ResetPasswordForm({ email }: { email: string | null }) {
  const { updatePassword } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [done, setDone] = useState<"customer" | "staff" | null>(null);
  const [pending, startTransition] = useTransition();
  const { errors, check, recheck } = useFormValidation(validate);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice(null);
    if (!check(form)) return;
    const password = String(new FormData(form).get("password"));
    startTransition(async () => {
      const result = await updatePassword(password);
      setNotice(toAuthNotice(result));
      if (result.ok) setDone(result.isStaff ? "staff" : "customer");
    });
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <FormNotice message={notice?.message ?? "Đã đặt mật khẩu mới."} tone="success" />
        {done === "staff" ? (
          <Link href={ROUTES.adminLogin} className="btn-primary w-full">
            Đăng nhập trang quản trị
          </Link>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Link href={ROUTES.cards} className="btn-primary">
              Tiếp tục mua sắm
            </Link>
            <Link href={ROUTES.accountOrders} className="btn-secondary">
              Đơn của tôi
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} onChange={(event) => recheck(event.currentTarget)} className="flex flex-col gap-4">
      {email && (
        <p className="text-sm">
          Tài khoản: <span className="font-mono break-all">{email}</span>
        </p>
      )}
      {/* Ô ẩn để trình quản lý mật khẩu biết lưu mật khẩu mới cho tài khoản nào. */}
      {email && <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />}
      <FormField id="reset-password" label="Mật khẩu mới" hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`} error={errors.password}>
        {(props) => (
          <PasswordInput {...props} name="password" autoComplete="new-password" className={inputClass(errors.password)} />
        )}
      </FormField>
      <FormField id="reset-confirm" label="Nhập lại mật khẩu mới" error={errors.confirm}>
        {(props) => <PasswordInput {...props} name="confirm" autoComplete="new-password" className={inputClass(errors.confirm)} />}
      </FormField>
      <button type="submit" disabled={pending} className="btn-primary mt-1 w-full">
        {pending ? "Đang lưu…" : "Lưu mật khẩu mới"}
      </button>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </form>
  );
}

/**
 * Server chưa thấy phiên: thử lấy phiên từ token sau dấu # (email gửi từ server bằng khóa secret, luồng implicit).
 * Được thì hiện form luôn và refresh để header nhận phiên; không được thì báo link hỏng, dẫn về trang quên mật khẩu.
 */
export function ResetLinkRecovery() {
  const { recoverSessionFromUrl } = useAuth();
  const [state, setState] = useState<{ status: "checking" } | { status: "ready" } | { status: "invalid"; error: string }>({
    status: "checking",
  });

  useEffect(() => {
    let active = true;
    recoverSessionFromUrl().then((result) => {
      if (!active) return;
      setState(result.ok ? { status: "ready" } : { status: "invalid", error: result.error });
    });
    return () => {
      active = false;
    };
  }, [recoverSessionFromUrl]);

  if (state.status === "checking") return <p className="font-mono text-sm text-mute">Đang kiểm tra link…</p>;
  if (state.status === "ready") return <ResetPasswordForm email={null} />;

  return (
    <div className="flex flex-col gap-4">
      <FormNotice message={state.error} />
      <Link href={ROUTES.forgotPassword} className="btn-primary w-full">
        Gửi lại link đặt lại mật khẩu
      </Link>
    </div>
  );
}
