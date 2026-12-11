import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Đăng ký" };

export default function SignupPage() {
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
      <SignupForm />
    </AuthShell>
  );
}
