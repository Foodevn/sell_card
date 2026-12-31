import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { USER_PARAMS, type UserRole, type UserStatus } from "@shared/constants/users";
import { cx } from "@shared/lib/format";
import type { UserStatsDto } from "@shared/models/dto/user.dto";
import { useAdminMessages } from "@/i18n/messages";

// Ô thống kê đầu trang; mỗi ô là link lọc nhanh theo vai trò hoặc trạng thái.

interface Tile {
  label: string;
  count: number;
  role?: UserRole;
  status?: UserStatus;
}

export function UserStats({
  stats,
  role,
  status,
}: {
  stats: UserStatsDto;
  /** Bộ lọc đang chọn, để đánh dấu ô tương ứng. */
  role?: UserRole;
  status?: UserStatus;
}) {
  const { admin } = useAdminMessages();
  const { roles, statuses } = admin.users;
  const tiles: Tile[] = [
    { label: admin.all, count: stats.total },
    { label: roles.customer, count: stats.byRole.customer, role: "customer" },
    { label: roles.staff, count: stats.byRole.staff, role: "staff" },
    { label: roles.admin, count: stats.byRole.admin, role: "admin" },
    { label: statuses.unverified, count: stats.byStatus.unverified, status: "unverified" },
    { label: statuses.locked, count: stats.byStatus.locked, status: "locked" },
  ];

  return (
    <nav aria-label={admin.users.quickFilter} className="overflow-hidden border-b border-rule">
      <ul className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => {
          const params = new URLSearchParams();
          if (tile.role) params.set(USER_PARAMS.role, tile.role);
          if (tile.status) params.set(USER_PARAMS.status, tile.status);
          const href = params.size > 0 ? `${ROUTES.adminUsers}?${params}` : ROUTES.adminUsers;
          const active = tile.role === role && tile.status === status;

          return (
            <li key={tile.label} className="border-r border-b border-rule">
              <Link
                to={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-full flex-col gap-1 px-4 py-3 hover:bg-cell focus-visible:-outline-offset-2 sm:px-6",
                  active && "bg-cell shadow-[inset_0_-3px_0_var(--color-accent)]",
                )}
              >
                <span className="text-sm text-mute">{tile.label}</span>
                <span className="tabular font-mono text-2xl leading-none font-bold">{tile.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
