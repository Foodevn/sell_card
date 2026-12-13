import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { SignupForm } from "@/components/auth/signup-form";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Đăng ký" };

// Đã đăng nhập thì chuyển tới `next` hoặc trang chủ (phần đọc phiên nằm trong Suspense, form vẫn trong static shell).
export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <AuthShell
      word="JOIN"
      title="Tạo tài khoản"
      description="Lưu địa chỉ, theo dõi đơn và nhận tin mở bán set mới."
      footer={
        <>
          Đã có tài khoản?{" "}
          <Link href={ROUTES.login} className="font-semibold underline underline-offset-2">
            Đăng nhập
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <SignedInRedirect searchParams={searchParams} />
      </Suspense>
      <SignupForm />
    </AuthShell>
  );
}
