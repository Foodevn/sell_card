import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Quên mật khẩu" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      word="RESET"
      title="Quên mật khẩu"
      description="Nhập email đã đăng ký, shop gửi link để bạn đặt mật khẩu mới."
      footer={
        <>
          Đăng ký bằng số điện thoại?{" "}
          <Link href={ROUTES.login} className="font-semibold underline underline-offset-2">
            Đăng nhập bằng mã OTP
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
