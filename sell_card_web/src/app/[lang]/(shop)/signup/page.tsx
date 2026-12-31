import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { SignupForm } from "@/components/auth/signup-form";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return { title: t.auth.signUp };
}

// Đã đăng nhập thì chuyển tới `next` hoặc trang chủ (phần đọc phiên nằm trong Suspense, form vẫn trong static shell).
export default function SignupPage({ searchParams }: PageProps<"/[lang]/signup">) {
  const t = useMessages();
  return (
    <AuthShell
      word="JOIN"
      title={t.auth.createAccount}
      description={t.auth.createText}
      footer={
        <>
          {t.auth.hasAccount}{" "}
          <Link href={ROUTES.login} className="font-semibold underline underline-offset-2">
            {t.common.signIn}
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
