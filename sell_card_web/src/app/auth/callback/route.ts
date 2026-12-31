import type { NextRequest } from "next/server";

import { loginErrorPath, type AuthCallbackError } from "@/components/auth/callback-errors";
import { safeNextPath } from "@/components/auth/safe-next";
import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkSignIn } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { endSession } from "../_lib/end-session";
import { redirectTo } from "../_lib/redirect";

// GET /auth/callback?code=...&next=/duong-dan
// Supabase Auth chuyển về đây sau khi đăng nhập Google / Facebook, và từ link trong email (xác minh tài khoản,
// quên mật khẩu) khi mẫu email còn dùng {{ .ConfirmationURL }} mặc định. Đổi `code` lấy phiên (PKCE: cần code verifier
// trong cookie của trình duyệt đã bắt đầu đăng nhập), ghi cookie phiên rồi chuyển tới `next` (chỉ đường dẫn nội bộ).
// Lỗi: về /login?error=<mã> (components/auth/callback-errors.ts).

/** Tham số auth-js gắn vào link quay về khi bật nhiều luồng PKCE song song (experimental.appendPkceFlowIdToRedirects). */
const PKCE_FLOW_ID_PARAM = "sb_flow_id";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeNextPath(params.get("next"));
  const isPasswordReset = next.split(/[?#]/)[0] === ROUTES.resetPassword;

  const fail = (error: AuthCallbackError) =>
    redirectTo(isPasswordReset ? loginErrorPath("reset") : loginErrorPath(error, next));

  // Supabase báo lỗi trên query: link hết hạn / đã dùng, người dùng hủy ở Google / Facebook...
  const errorCode = params.get("error_code");
  const error = params.get("error");
  if (errorCode || error) {
    if (errorCode === "otp_expired") return fail("expired");
    return fail(error === "access_denied" ? "oauth" : "link");
  }

  const code = params.get("code");
  if (!code) {
    // Không có `code`: email được gửi từ server bằng khóa secret (luồng implicit), token nằm sau dấu # nên server
    // không đọc được. Trình duyệt giữ nguyên phần # khi theo chuyển hướng không có #, nên chuyển tiếp tới
    // /reset-password để trang đó tự lấy phiên (hooks/use-auth.ts: recoverSessionFromUrl).
    // Đổi mẫu email sang /auth/confirm?token_hash=... thì không cần đường vòng này.
    if (isPasswordReset) return redirectTo(ROUTES.resetPassword);
    return fail("link");
  }

  if (!isSupabaseConfigured) return fail("link");

  const supabase = await createClient();
  const flowId = params.get(PKCE_FLOW_ID_PARAM);
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
  if (exchangeError) return fail("link");

  // Đặt lại mật khẩu dùng chung cho khách và nhân viên; còn lại thì tài khoản nhân viên không vào được cửa hàng.
  if (!isPasswordReset && (await checkSignIn("shop")) === "wrong-area") {
    await endSession("shop");
    return redirectTo(loginErrorPath("staff"));
  }

  return redirectTo(next);
}
