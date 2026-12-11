import Link from "next/link";

import { RoleBadge, StatusBadge, UserAvatar } from "@/components/admin/user-badges";
import { ROUTES } from "@/constants/routes";
import { SIGN_UP_METHOD_LABELS } from "@/constants/users";
import { formatDate, formatPhone, formatVnd } from "@/lib/format";
import type { UserSummaryDto } from "@/models/dto/user.dto";

// Bảng người dùng: máy tính xem đủ cột; điện thoại cuộn ngang trong khung (cột tên vẫn đọc được đầu tiên).

const th = "px-4 py-3 text-left font-normal whitespace-nowrap first:sm:pl-6 last:sm:pr-6";
const td = "px-4 py-3 align-middle first:sm:pl-6 last:sm:pr-6";

export function UserTable({ users }: { users: UserSummaryDto[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[64rem] border-collapse text-sm">
        <caption className="sr-only">Danh sách người dùng</caption>
        <thead>
          <tr className="border-b border-rule font-mono text-xs text-mute">
            <th scope="col" className={th}>
              Người dùng
            </th>
            <th scope="col" className={th}>
              Số điện thoại
            </th>
            <th scope="col" className={th}>
              Vai trò
            </th>
            <th scope="col" className={th}>
              Trạng thái
            </th>
            <th scope="col" className={th}>
              Đăng ký bằng
            </th>
            <th scope="col" className={`${th} text-right`}>
              Đơn
            </th>
            <th scope="col" className={`${th} text-right`}>
              Đã chi
            </th>
            <th scope="col" className={th}>
              Tham gia
            </th>
            <th scope="col" className={th}>
              Đăng nhập gần nhất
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
                      href={ROUTES.adminUser(user.id)}
                      className="font-semibold underline-offset-2 hover:underline focus-visible:outline-offset-1"
                    >
                      {user.fullName}
                    </Link>
                    <p className="max-w-[16rem] truncate font-mono text-xs text-mute">{user.email ?? "Chưa có email"}</p>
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
              <td className={`${td} whitespace-nowrap`}>{SIGN_UP_METHOD_LABELS[user.signUpMethod]}</td>
              <td className={`${td} tabular text-right font-mono`}>{user.orderCount}</td>
              <td className={`${td} tabular text-right font-mono whitespace-nowrap`}>{formatVnd(user.totalSpentVnd)}</td>
              <td className={`${td} tabular font-mono whitespace-nowrap`}>{formatDate(user.createdAt)}</td>
              <td className={`${td} tabular font-mono whitespace-nowrap`}>
                {user.lastSignInAt ? formatDate(user.lastSignInAt) : <span className="text-mute">Chưa đăng nhập</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
