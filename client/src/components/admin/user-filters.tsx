import { Form, Link } from "react-router";

import { ROUTES } from "@shared/constants/routes";
import { USER_PARAMS, USER_ROLES, USER_SORT_OPTIONS, USER_STATUSES } from "@shared/constants/users";
import { useAdminMessages } from "@/i18n/messages";

// Bộ lọc người dùng: form GET (chạy cả khi chưa tải JavaScript), giá trị giữ trên URL để chia sẻ được.
// Đổi bộ lọc thì về trang 1 (form không gửi tham số page).

const fieldClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";

export function UserFilters({ params }: { params: URLSearchParams }) {
  const { admin } = useAdminMessages();
  const hasFilters = [USER_PARAMS.q, USER_PARAMS.role, USER_PARAMS.status].some((name) => params.get(name));

  return (
    <Form
      key={params.toString()}
      action={ROUTES.adminUsers}
      role="search"
      className="grid gap-3 border-b border-rule px-4 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_10rem_10rem_12rem_auto] lg:items-end"
    >
      <label className={`${labelClass} sm:col-span-2 lg:col-span-1`}>
        {admin.search}
        <input
          type="search"
          name={USER_PARAMS.q}
          defaultValue={params.get(USER_PARAMS.q) ?? ""}
          placeholder={admin.users.searchPlaceholder}
          autoComplete="off"
          className={`${fieldClass} font-normal`}
        />
      </label>
      <label className={labelClass}>
        {admin.users.role}
        <select name={USER_PARAMS.role} defaultValue={params.get(USER_PARAMS.role) ?? ""} className={`${fieldClass} font-normal`}>
          <option value="">{admin.all}</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {admin.users.roles[role]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        {admin.status}
        <select name={USER_PARAMS.status} defaultValue={params.get(USER_PARAMS.status) ?? ""} className={`${fieldClass} font-normal`}>
          <option value="">{admin.all}</option>
          {USER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {admin.users.statuses[status]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        {admin.sort}
        <select name={USER_PARAMS.sort} defaultValue={params.get(USER_PARAMS.sort) ?? "newest"} className={`${fieldClass} font-normal`}>
          {USER_SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {admin.users.sorts[option]}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
        <button type="submit" className="btn-primary min-h-11 flex-1 lg:flex-none">
          {admin.filter}
        </button>
        {hasFilters && (
          <Link to={ROUTES.adminUsers} className="btn-secondary min-h-11 flex-1 px-4 lg:flex-none">
            {admin.clear}
          </Link>
        )}
      </div>
    </Form>
  );
}
