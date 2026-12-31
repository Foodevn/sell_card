import { Navigate, useSearchParams } from "react-router";

import { AUTH_NOTICE_PARAM, isAuthNoticeCode } from "@shared/lib/auth-notices";
import { safeNextPath } from "@shared/lib/safe-next";
import { FormNotice } from "@/components/ui/form-notice";
import { useSession } from "@/hooks/use-session";
import { useMessages } from "@/i18n/messages";

/**
 * Đặt trên trang đăng nhập / đăng ký: đã đăng nhập (hoặc vừa đăng nhập xong) thì chuyển tới `next` trên URL, không có
 * thì trang chủ. Chưa đăng nhập thì hiện câu báo khi được chuyển về từ link email, Google, Facebook (?notice=<mã>).
 */
export function SignedInRedirect() {
  const t = useMessages();
  const [params] = useSearchParams();
  const { user } = useSession();
  if (user) return <Navigate to={safeNextPath(params.get("next"))} replace />;

  const notice = params.get(AUTH_NOTICE_PARAM);
  if (!isAuthNoticeCode(notice)) return null;
  return <FormNotice message={t.auth.callback[notice]} tone={notice === "verified" ? "success" : "error"} />;
}
