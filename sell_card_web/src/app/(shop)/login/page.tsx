import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <AuthShell
      word="SIGN IN"
      title="Đăng nhập"
      description="Bằng email, số điện thoại hoặc tài khoản Google, Facebook."
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link href={ROUTES.signup} className="font-semibold underline underline-offset-2">
            Đăng ký
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
