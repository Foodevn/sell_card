import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { useAdminMessages } from "#i18n";
import { UserFilters } from "@/components/admin/user-filters";
import { UserStats } from "@/components/admin/user-stats";
import { UserTable } from "@/components/admin/user-table";
import { Pagination } from "@/components/ui/pagination";
import { ROUTES } from "@/constants/routes";
import { getAdminMessages, getErrorMessages } from "@/i18n/server";
import { toUrlSearchParams } from "@/models/dto/card.dto";
import { parseListUsersQuery } from "@/models/dto/user.dto";
import { userService } from "@/services/user.service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getAdminMessages();
  return { title: t.admin.title(t.admin.users.title) };
}

// Quản lý người dùng: thống kê, lọc, bảng, phân trang. searchParams là dữ liệu lúc request: đọc trong <Suspense>.
export default function AdminUsersPage({ searchParams }: PageProps<"/[lang]/admin/users">) {
  const t = useAdminMessages();
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">{t.admin.breadcrumb(t.admin.users.title)}</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{t.admin.users.title}</h1>
      </div>
      <Suspense fallback={<UsersSkeleton />}>
        <Users searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Users({ searchParams }: { searchParams: PageProps<"/[lang]/admin/users">["searchParams"] }) {
  const t = await getAdminMessages();
  const params = toUrlSearchParams(await searchParams);
  const query = parseListUsersQuery(params);
  const stats = await userService.getStats();

  if (!query.ok) {
    return (
      <>
        <UserStats stats={stats} />
        <div role="alert" className="px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.catalog.invalidFilter(query.error(await getErrorMessages()))}</p>
          <Link href={ROUTES.adminUsers} className="mt-3 inline-block underline underline-offset-2">
            {t.admin.clearFilters}
          </Link>
        </div>
      </>
    );
  }

  const { items, total, page, pageCount, limit } = await userService.listUsers(query.data);
  const first = (page - 1) * limit + 1;

  return (
    <>
      <UserStats stats={stats} role={query.data.role} status={query.data.status} />
      <UserFilters params={params} />
      <h2 className="sr-only">{t.admin.users.list}</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.admin.users.empty}</p>
          <Link href={ROUTES.adminUsers} className="btn-secondary mt-1">
            {t.admin.clearFilters}
          </Link>
        </div>
      ) : (
        <>
          <UserTable users={items} />
          <Pagination basePath={ROUTES.adminUsers} params={params} page={page} pageCount={pageCount} />
          <p className="tabular px-4 py-4 font-mono text-xs text-mute sm:px-6">
            {t.admin.users.showing(first, first + items.length - 1, total)}
          </p>
        </>
      )}
    </>
  );
}

function UsersSkeleton() {
  const t = useAdminMessages();
  return (
    <div aria-busy="true">
      <div className="h-[4.5rem] border-b border-rule" />
      <p className="px-4 py-6 font-mono text-sm text-mute sm:px-6">{t.admin.users.loading}</p>
    </div>
  );
}
