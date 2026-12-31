import { Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { formatPhone } from "@shared/lib/format";
import type { UserSummaryDto } from "@shared/models/dto/user.dto";
import { RoleBadge, StatusBadge, UserAvatar } from "@/components/admin/user-badges";
import { useAdminMessages } from "@/i18n/messages";

// Bảng người dùng: máy tính xem đủ cột; điện thoại cuộn ngang trong khung (cột tên vẫn đọc được đầu tiên).

const th = "px-4 py-3 text-left font-normal whitespace-nowrap first:sm:pl-6 last:sm:pr-6";
const td = "px-4 py-3 align-middle first:sm:pl-6 last:sm:pr-6";

export function UserTable({ users }: { users: UserSummaryDto[] }) {
  const t = useAdminMessages();
  const text = t.admin.users;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[64rem] border-collapse text-sm">
        <caption className="sr-only">{text.list}</caption>
        <thead>
          <tr className="border-b border-rule font-mono text-xs text-mute">
            <th scope="col" className={th}>
              {text.user}
            </th>
            <th scope="col" className={th}>
              {t.common.phone}
            </th>
            <th scope="col" className={th}>
              {text.role}
            </th>
            <th scope="col" className={th}>
              {t.admin.status}
            </th>
            <th scope="col" className={th}>
              {text.signedUpWith}
            </th>
            <th scope="col" className={`${th} text-right`}>
              {text.orders}
            </th>
            <th scope="col" className={`${th} text-right`}>
              {text.spent}
            </th>
            <th scope="col" className={th}>
              {text.joined}
            </th>
            <th scope="col" className={th}>
              {text.lastSignIn}
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-rule hover:bg-cell">
              <td className={td}>
                <div className="flex items-center gap-3">
                  <UserAvatar fullName={user.fullName} />
                  <div className="min-w-0">
                    <Link
                      to={ROUTES.adminUser(user.id)}
                      className="font-semibold underline-offset-2 hover:underline focus-visible:outline-offset-1"
                    >
                      {user.fullName}
                    </Link>
                    <p className="max-w-[16rem] truncate font-mono text-xs text-mute">{user.email ?? text.noEmail}</p>
                  </div>
                </div>
              </td>
              <td className={`${td} tabular font-mono whitespace-nowrap`}>
                {user.phone ? formatPhone(user.phone) : <span className="text-mute">—</span>}
              </td>
              <td className={td}>
                <RoleBadge role={user.role} />
              </td>
              <td className={td}>
                <StatusBadge status={user.status} />
              </td>
              <td className={`${td} whitespace-nowrap`}>{text.signUpMethods[user.signUpMethod]}</td>
              <td className={`${td} tabular text-right font-mono`}>{user.orderCount}</td>
              <td className={`${td} tabular text-right font-mono whitespace-nowrap`}>{t.format.vnd(user.totalSpentVnd)}</td>
              <td className={`${td} tabular font-mono whitespace-nowrap`}>{t.format.date(user.createdAt)}</td>
              <td className={`${td} tabular font-mono whitespace-nowrap`}>
                {user.lastSignInAt ? t.format.date(user.lastSignInAt) : <span className="text-mute">{text.neverSignedIn}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
