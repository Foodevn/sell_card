import { redirect } from "next/navigation";

import { AUTH_ERROR_PARAM, isAuthCallbackError } from "@/components/auth/callback-errors";
import { safeNextPath } from "@/components/auth/safe-next";
import { getViewer } from "@/components/auth/viewer";
import { FormNotice } from "@/components/ui/form-notice";
import { getMessages } from "@/i18n/server";

// Đặt trên trang đăng nhập / đăng ký: đã đăng nhập thì chuyển tới `next` (hoặc trang chủ);
// trang đăng nhập còn hiện lỗi từ /auth/callback, /auth/confirm (?error=<mã>).
// Đọc cookie và searchParams: bọc trong <Suspense fallback={null}>; form vẫn nằm sẵn trong static shell.
// Dùng profile (getViewer) như requireStaff, để người có phiên nhưng thiếu profile không bị chuyển qua lại mãi
// giữa /login và trang cần đăng nhập.

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export async function SignedInRedirect({
  searchParams,
  showCallbackError = false,
}: {
  searchParams: SearchParams;
  showCallbackError?: boolean;
}) {
  const params = await searchParams;
  if (await getViewer()) redirect(safeNextPath(first(params.next)));

  if (!showCallbackError) return null;
  const error = first(params[AUTH_ERROR_PARAM]);
  if (!isAuthCallbackError(error)) return null;
  const t = await getMessages();
  return <FormNotice message={t.auth.callback[error]} />;
}
