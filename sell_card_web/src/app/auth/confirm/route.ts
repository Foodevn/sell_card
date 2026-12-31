import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

import { loginErrorPath } from "@/components/auth/callback-errors";
import { safeNextPath } from "@/components/auth/safe-next";
import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkSignIn } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { endSession } from "../_lib/end-session";
import { redirectTo } from "../_lib/redirect";

// GET /auth/confirm?token_hash=...&type=recovery&next=/reset-password
// Cho mẫu email đã đổi trên Supabase Dashboard (Authentication > Email Templates), ví dụ:
//   Reset Password: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
//   Confirm signup: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/
// verifyOtp bằng token_hash không cần code verifier, nên link mở được ở trình duyệt / máy khác và cả với email
// gửi từ server bằng khóa secret (nhân viên gửi email đặt lại mật khẩu). Thành công: ghi cookie phiên rồi tới `next`.
// Lỗi: về /login?error=<mã> (components/auth/callback-errors.ts).

const EMAIL_OTP_TYPES = ["recovery", "email", "signup", "magiclink", "email_change", "invite"] as const;

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && (EMAIL_OTP_TYPES as readonly string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  const isPasswordReset = type === "recovery";
  const next = safeNextPath(params.get("next"), isPasswordReset ? ROUTES.resetPassword : ROUTES.home);

  if (!tokenHash || !isEmailOtpType(type) || !isSupabaseConfigured) {
    return redirectTo(loginErrorPath(isPasswordReset ? "reset" : "link"));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  if (error) {
    if (isPasswordReset) return redirectTo(loginErrorPath("reset"));
    return redirectTo(loginErrorPath(error.code === "otp_expired" ? "expired" : "link", next));
  }

  // Như /auth/callback: chỉ link đặt lại mật khẩu dùng được cho cả tài khoản nhân viên.
  if (!isPasswordReset && (await checkSignIn("shop")) === "wrong-area") {
    await endSession("shop");
    return redirectTo(loginErrorPath("staff"));
  }

  return redirectTo(next);
}
