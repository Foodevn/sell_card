import type { Metadata } from "next";
import Link from "next/link";

import { useAdminMessages } from "#i18n";
import { ROUTES } from "@/constants/routes";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).meta.pageNotFound };
}

export default function AdminNotFound() {
  const t = useAdminMessages();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="font-pixel text-6xl leading-none">404</p>
      <h1 className="text-xl font-bold">{t.admin.notFound}</h1>
      <Link href={ROUTES.adminUsers} className="btn-primary mt-2">
        {t.admin.backToUsers}
      </Link>
    </div>
  );
}
