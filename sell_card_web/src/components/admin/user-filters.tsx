import Form from "next/form";
import Link from "next/link";

import { ROUTES } from "@/constants/routes";
import {
  USER_PARAMS,
  USER_ROLE_LABELS,
  USER_ROLES,
  USER_SORT_LABELS,
  USER_SORT_OPTIONS,
  USER_STATUS_LABELS,
  USER_STATUSES,
} from "@/constants/users";

// Bộ lọc người dùng: form GET (chạy cả khi chưa tải JavaScript), giá trị giữ trên URL để chia sẻ được.
// Đổi bộ lọc thì về trang 1 (form không gửi tham số page).

const fieldClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";

export function UserFilters({ params }: { params: URLSearchParams }) {
  const hasFilters = [USER_PARAMS.q, USER_PARAMS.role, USER_PARAMS.status].some((name) => params.get(name));

  return (
    <Form
      key={params.toString()}
      action={ROUTES.adminUsers}
      role="search"
      className="grid gap-3 border-b border-rule px-4 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_10rem_10rem_12rem_auto] lg:items-end"
    >
      <label className={`${labelClass} sm:col-span-2 lg:col-span-1`}>
        Tìm kiếm
        <input
          type="search"
          name={USER_PARAMS.q}
          defaultValue={params.get(USER_PARAMS.q) ?? ""}
          placeholder="Tên, email hoặc số điện thoại"
          autoComplete="off"
          className={`${fieldClass} font-normal`}
        />
      </label>
      <label className={labelClass}>
        Vai trò
        <select name={USER_PARAMS.role} defaultValue={params.get(USER_PARAMS.role) ?? ""} className={`${fieldClass} font-normal`}>
          <option value="">Tất cả</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {USER_ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        Trạng thái
        <select name={USER_PARAMS.status} defaultValue={params.get(USER_PARAMS.status) ?? ""} className={`${fieldClass} font-normal`}>
          <option value="">Tất cả</option>
          {USER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {USER_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        Sắp xếp
        <select name={USER_PARAMS.sort} defaultValue={params.get(USER_PARAMS.sort) ?? "newest"} className={`${fieldClass} font-normal`}>
          {USER_SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {USER_SORT_LABELS[option]}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
        <button type="submit" className="btn-primary min-h-11 flex-1 lg:flex-none">
          Lọc
        </button>
        {hasFilters && (
          <Link href={ROUTES.adminUsers} className="btn-secondary min-h-11 flex-1 px-4 lg:flex-none">
            Xóa lọc
          </Link>
        )}
      </div>
    </Form>
  );
}
