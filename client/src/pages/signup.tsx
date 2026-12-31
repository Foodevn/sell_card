import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { SignupForm } from "@/components/auth/signup-form";
import { useTitle } from "@/hooks/use-title";
import { useMessages } from "@/i18n/messages";

export function Component() {
  const t = useMessages();
  useTitle(t.auth.signUp);
  return (
    <AuthShell
      word="JOIN"
      title={t.auth.createAccount}
      description={t.auth.createText}
      footer={
        <>
          {t.auth.hasAccount}{" "}
          <Link to={ROUTES.login} className="font-semibold underline underline-offset-2">
            {t.common.signIn}
          </Link>
        </>
      }
    >
      <SignedInRedirect />
      <SignupForm />
    </AuthShell>
  );
}
