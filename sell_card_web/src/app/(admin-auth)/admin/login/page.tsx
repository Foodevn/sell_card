import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EmailLogin } from "@/components/auth/login-form";
import { adminNextPath } from "@/components/auth/safe-next";
import { ROUTES } from "@/constants/routes";
import { AdminLoginLayout } from "@/layouts/admin-layout";
import { getStaffProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Đăng nhập quản trị", robots: { index: false, follow: false } };

// /admin/login?next=/admin/...: đăng nhập riêng cho nhân viên / quản trị, phiên không dùng chung với khách (/login).
// Nằm ngoài route group (admin) vì layout ở đó chuyển người chưa đăng nhập về chính trang này.
// Chỉ có email + mật khẩu: đăng nhập bằng Google hoặc OTP tự tạo tài khoản mới, không hợp với trang quản trị.
export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <AdminLoginLayout>
      <section aria-labelledby="admin-login-title" className="flex flex-1 justify-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="flex w-full max-w-[26rem] flex-col gap-6">
          <div>
            <h1 id="admin-login-title" className="text-3xl leading-tight font-bold">
              Đăng nhập quản trị
            </h1>
            <p className="mt-2 text-mute">Dành cho nhân viên và quản trị viên của shop.</p>
          </div>
          <Suspense fallback={null}>
            <SignedInStaffRedirect searchParams={searchParams} />
          </Suspense>
          <EmailLogin scope="admin" />
          <p className="border-t border-rule pt-5 text-sm">
            Bạn là khách mua hàng?{" "}
            <Link href={ROUTES.login} className="font-semibold underline underline-offset-2">
              Đăng nhập ở cửa hàng
            </Link>
          </p>
        </div>
      </section>
    </AdminLoginLayout>
  );
}

/** Đã đăng nhập quản trị rồi thì đi thẳng tới `next`. */
async function SignedInStaffRedirect({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { next } = await searchParams;
  if (isSupabaseConfigured && (await getStaffProfile())) redirect(adminNextPath(next));
  return null;
}
