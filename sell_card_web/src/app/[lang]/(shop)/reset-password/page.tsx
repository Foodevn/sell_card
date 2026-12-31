import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useMessages } from "#i18n";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetLinkRecovery, ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";
import { getSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return { title: t.auth.resetTitle, robots: { index: false } };
}

// Mở từ link trong email quên mật khẩu: /auth/callback (hoặc /auth/confirm) đã đổi link lấy phiên rồi chuyển về đây.
// Có phiên: form đặt mật khẩu mới. Chưa có: thử token sau dấu # (email gửi từ server), không được thì báo link hỏng.
// Đọc cookie phiên: phần đó nằm trong <Suspense>, khung trang vẫn prerender được.
export default function ResetPasswordPage() {
  const t = useMessages();
  return (
    <AuthShell
      word="NEW PASS"
      title={t.auth.resetTitle}
      description={t.auth.resetText}
      footer={
        <>
          {t.auth.linkExpired}{" "}
          <Link href={ROUTES.forgotPassword} className="font-semibold underline underline-offset-2">
            {t.auth.resend}
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="font-mono text-sm text-mute">{t.auth.checkingLink}</p>}>
        <ResetPasswordGate />
      </Suspense>
    </AuthShell>
  );
}

async function ResetPasswordGate() {
  const user = isSupabaseConfigured ? await getSessionUser() : null;
  return user ? <ResetPasswordForm email={user.email} /> : <ResetLinkRecovery />;
}
