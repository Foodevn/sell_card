import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResetLinkRecovery, ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ROUTES } from "@/constants/routes";
import { getSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Đặt mật khẩu mới", robots: { index: false } };

// Mở từ link trong email quên mật khẩu: /auth/callback (hoặc /auth/confirm) đã đổi link lấy phiên rồi chuyển về đây.
// Có phiên: form đặt mật khẩu mới. Chưa có: thử token sau dấu # (email gửi từ server), không được thì báo link hỏng.
// Đọc cookie phiên: phần đó nằm trong <Suspense>, khung trang vẫn prerender được.
export default function ResetPasswordPage() {
  return (
    <AuthShell
      word="NEW PASS"
      title="Đặt mật khẩu mới"
      description="Chọn mật khẩu mới cho tài khoản của bạn. Sau khi lưu, bạn vẫn đang đăng nhập."
      footer={
        <>
          Link hết hạn hoặc đã dùng?{" "}
          <Link href={ROUTES.forgotPassword} className="font-semibold underline underline-offset-2">
            Gửi lại link
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="font-mono text-sm text-mute">Đang kiểm tra link…</p>}>
        <ResetPasswordGate />
      </Suspense>
    </AuthShell>
  );
}

async function ResetPasswordGate() {
  const user = isSupabaseConfigured ? await getSessionUser() : null;
  return user ? <ResetPasswordForm email={user.email} /> : <ResetLinkRecovery />;
}
