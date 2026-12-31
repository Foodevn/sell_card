import { Link, type LoaderFunctionArgs, useLoaderData, useSearchParams } from "react-router";

import { API_ROUTES, ROUTES } from "@shared/constants/routes";
import { USER_PARAMS, type UserRole, type UserStatus } from "@shared/constants/users";
import type { UserPageDto, UserStatsDto } from "@shared/models/dto/user.dto";
import { UserFilters } from "@/components/admin/user-filters";
import { UserStats } from "@/components/admin/user-stats";
import { UserTable } from "@/components/admin/user-table";
import { Pagination } from "@/components/ui/pagination";
import { useTitle } from "@/hooks/use-title";
import { useAdminMessages } from "@/i18n/messages";
import { loadList } from "@/lib/api";

export const loader = ({ request }: LoaderFunctionArgs) => loadList<UserPageDto, UserStatsDto>(request, API_ROUTES.adminUsers);

// Quản lý người dùng: thống kê, lọc, bảng, phân trang.
export function Component() {
  const t = useAdminMessages();
  const data = useLoaderData<typeof loader>();
  useTitle(t.admin.title(t.admin.users.title));
  return (
    <>
      <div className="border-b border-rule px-4 py-5 sm:px-6">
        <p className="font-mono text-xs text-mute">{t.admin.breadcrumb(t.admin.users.title)}</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold">{t.admin.users.title}</h1>
      </div>
      <Users {...data} />
    </>
  );
}

function Users({ stats, page: result, error }: Awaited<ReturnType<typeof loader>>) {
  const t = useAdminMessages();
  const [params] = useSearchParams();

  if (!result) {
    return (
      <>
        <UserStats stats={stats} />
        <div role="alert" className="px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.catalog.invalidFilter(error ?? "")}</p>
          <Link to={ROUTES.adminUsers} className="mt-3 inline-block underline underline-offset-2">
            {t.admin.clearFilters}
          </Link>
        </div>
      </>
    );
  }

  const { items, total, page, pageCount, limit } = result;
  const first = (page - 1) * limit + 1;

  return (
    <>
      <UserStats stats={stats} role={(params.get(USER_PARAMS.role) || undefined) as UserRole | undefined} status={(params.get(USER_PARAMS.status) || undefined) as UserStatus | undefined} />
      <UserFilters params={params} />
      <h2 className="sr-only">{t.admin.users.list}</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
          <p className="font-semibold">{t.admin.users.empty}</p>
          <Link to={ROUTES.adminUsers} className="btn-secondary mt-1">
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
