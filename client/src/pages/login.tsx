import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";

// /login?next=/duong-dan: đăng nhập xong quay lại `next` (components/auth/signed-in-redirect.tsx).
export function Component() {
  const t = useMessages();
  useTitle(t.common.signIn);
  return (
    <AuthShell
      word="SIGN IN"
      title={t.common.signIn}
      description={t.auth.signInText}
      footer={
        <>
          {t.auth.noAccount}{" "}
          <Link to={ROUTES.signup} className="font-semibold underline underline-offset-2">
            {t.auth.signUp}
          </Link>
        </>
      }
    >
      <SignedInRedirect />
      <LoginForm />
    </AuthShell>
  );
}
