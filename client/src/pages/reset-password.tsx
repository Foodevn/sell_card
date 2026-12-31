import { useEffect } from "react";
import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";

import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { FormNotice } from "@/components/ui/form-notice";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";
import { callApi } from "@/lib/api";

/** Mở từ link trong email: /reset-password?token=... Hỏi server link còn dùng được không, của tài khoản nào. */
export async function loader({ request }: LoaderFunctionArgs) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const result = await callApi<{ data: { email: string | null } }>(API_ROUTES.checkResetToken, {
    method: "POST",
    body: { token },
    signal: request.signal,
  });
  if (result.ok) return { token, email: result.body.data.email, error: null };
  return { token: null, email: null, error: result.error, offline: result.status === 0 };
}

/** Đặt xong mật khẩu thì mã hết dùng được: không kiểm tra lại khi trang đọc lại phiên đăng nhập. */
export const shouldRevalidate = () => false;

export function Component() {
  const t = useMessages();
  const link = useLoaderData<typeof loader>();
  useTitle(t.auth.resetTitle);

  // Xóa mã khỏi thanh địa chỉ (và lịch sử trình duyệt) ngay khi đã đọc.
  useEffect(() => {
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);

  return (
    <AuthShell
      word="NEW PASS"
      title={t.auth.resetTitle}
      description={t.auth.resetText}
      footer={
        <>
          {t.auth.linkExpired}{" "}
          <Link to={ROUTES.forgotPassword} className="font-semibold underline underline-offset-2">
            {t.auth.resend}
          </Link>
        </>
      }
    >
      {link.token !== null ? (
        <ResetPasswordForm token={link.token} email={link.email} />
      ) : (
        <div className="flex flex-col gap-4">
          <FormNotice message={link.offline ? t.common.loadOffline : (link.error ?? t.auth.errors.resetLinkInvalid)} />
          <Link to={ROUTES.forgotPassword} className="btn-primary w-full">
            {t.auth.resendReset}
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
