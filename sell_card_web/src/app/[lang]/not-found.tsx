import Link from "next/link";

import { useMessages } from "#i18n";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

// Khi layout của nhóm trang báo 404: khách mở /admin (requireStaff trong layouts/admin-layout.tsx).
// Các trường hợp còn lại dùng not-found.tsx trong (shop), (admin)/admin.
export default function NotFound() {
  const t = useMessages();
  return (
    <main className="viewfinder flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      {/* Đè tiêu đề của trang quản trị ("Đơn hàng · Quản trị"): người ngoài không cần biết ở đây có trang gì. */}
      <title>{`${t.meta.pageNotFound} · ${SITE.name}`}</title>
      <p className="font-pixel text-6xl leading-none">404</p>
      <h1 className="text-xl font-bold">{t.meta.pageNotFound}</h1>
      <Link href={ROUTES.home} className="btn-primary mt-2">
        {t.common.home}
      </Link>
    </main>
  );
}
