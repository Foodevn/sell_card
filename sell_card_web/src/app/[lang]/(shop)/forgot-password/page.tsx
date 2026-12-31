import type { Metadata } from "next";
import Link from "next/link";

import { useMessages } from "#i18n";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return { title: t.auth.forgotTitle };
}

export default function ForgotPasswordPage() {
  const t = useMessages();
  return (
    <AuthShell
      word="RESET"
      title={t.auth.forgotTitle}
      description={t.auth.forgotText}
      footer={
        <>
          {t.auth.usedPhone}{" "}
          <Link href={ROUTES.login} className="font-semibold underline underline-offset-2">
            {t.auth.signInWithOtp}
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
