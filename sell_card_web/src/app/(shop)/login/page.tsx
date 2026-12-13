import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

// /login?next=/duong-dan: đăng nhập xong quay lại `next` (form tự đọc trên URL, xem hooks/use-auth.ts).
// Form nằm trong static shell; phần đọc phiên (đã đăng nhập thì chuyển đi) và lỗi ?error= stream vào sau.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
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
      <Suspense fallback={null}>
        <SignedInRedirect searchParams={searchParams} showCallbackError />
      </Suspense>
      <LoginForm />
    </AuthShell>
  );
}
