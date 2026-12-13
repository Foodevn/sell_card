"use client";

import { useState, useTransition, type ReactElement } from "react";

import { FormNotice } from "@/components/ui/form-notice";
import { toAuthNotice, useAuth, type AuthNotice, type OAuthProvider } from "@/hooks/use-auth";

// Đăng nhập bằng Google / Facebook (Supabase Auth, OAuth). Logo dùng đúng màu của từng hãng như nút đăng nhập chuẩn.

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

function FacebookLogo() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.23 2.69.23v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"
      />
    </svg>
  );
}

const PROVIDERS: Array<{ id: OAuthProvider; label: string; Logo: () => ReactElement }> = [
  { id: "google", label: "Google", Logo: GoogleLogo },
  { id: "facebook", label: "Facebook", Logo: FacebookLogo },
];

/** Đường kẻ ngang có chữ ở giữa, ngăn form chính với nút đăng nhập mạng xã hội. */
export function AuthDivider({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-3 font-mono text-xs text-mute">
      <span aria-hidden="true" className="h-px flex-1 bg-rule" />
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-rule" />
    </p>
  );
}

export function OAuthButtons() {
  const { signInWithProvider } = useAuth();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [pending, startTransition] = useTransition();

  function onClick(provider: OAuthProvider) {
    startTransition(async () => {
      const result = await signInWithProvider(provider);
      setNotice(toAuthNotice(result));
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {PROVIDERS.map(({ id, label, Logo }) => (
          <button
            key={id}
            type="button"
            disabled={pending}
            onClick={() => onClick(id)}
            className="btn-secondary w-full bg-cell font-sans font-semibold disabled:opacity-60"
          >
            <Logo />
            {label}
          </button>
        ))}
      </div>
      <FormNotice message={notice?.message ?? null} tone={notice?.tone} />
    </div>
  );
}
