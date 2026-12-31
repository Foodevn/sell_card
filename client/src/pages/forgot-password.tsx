import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";

export function Component() {
  const t = useMessages();
  useTitle(t.auth.forgotTitle);
  return (
    <AuthShell
      word="RESET"
      title={t.auth.forgotTitle}
      description={t.auth.forgotText}
      footer={
        <>
          {t.auth.rememberPassword}{" "}
          <Link to={ROUTES.login} className="font-semibold underline underline-offset-2">
            {t.common.signIn}
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
