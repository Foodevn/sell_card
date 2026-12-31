import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return { title: t.common.signIn, robots: { index: false } };
}

// /login?next=/duong-dan: đăng nhập xong quay lại `next` (form tự đọc trên URL, xem hooks/use-auth.ts).
// Form nằm trong static shell; phần đọc phiên (đã đăng nhập thì chuyển đi) và lỗi ?error= stream vào sau.
export default function LoginPage({ searchParams }: PageProps<"/[lang]/login">) {
  const t = useMessages();
  return (
    <AuthShell
      word="SIGN IN"
      title={t.common.signIn}
      description={t.auth.signInText}
      footer={
        <>
          {t.auth.noAccount}{" "}
          <Link href={ROUTES.signup} className="font-semibold underline underline-offset-2">
            {t.auth.signUp}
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
