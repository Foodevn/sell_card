import { Form, Link } from "react-router";

import { PAYMENT_METHOD_IDS, PAYMENT_METHOD_SHORT_LABELS, SHIPPING_METHOD_LABELS, SHIPPING_METHODS } from "@shared/constants/checkout";
import { ORDER_PARAMS, ORDER_SORT_OPTIONS } from "@shared/constants/orders";
import { ROUTES } from "@shared/constants/routes";
import { useAdminMessages } from "@/i18n/messages";

// Bộ lọc đơn: form GET, giữ tab trạng thái đang chọn (trường ẩn). Đổi bộ lọc thì về trang 1.

const fieldClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base font-normal";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";

export function OrderFilters({ params }: { params: URLSearchParams }) {
  const { admin } = useAdminMessages();
  const status = params.get(ORDER_PARAMS.status);
  const hasFilters = [ORDER_PARAMS.q, ORDER_PARAMS.payment, ORDER_PARAMS.shipping].some((name) => params.get(name));
  const clearHref = status ? `${ROUTES.adminOrders}?${ORDER_PARAMS.status}=${status}` : ROUTES.adminOrders;

  return (
    <Form
      key={params.toString()}
      action={ROUTES.adminOrders}
      role="search"
      className="grid gap-3 border-b border-rule px-4 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_10rem_10rem_11rem_auto] lg:items-end"
    >
      {status && <input type="hidden" name={ORDER_PARAMS.status} value={status} />}
      <label className={`${labelClass} sm:col-span-2 lg:col-span-1`}>
        {admin.search}
        <input
          type="search"
          name={ORDER_PARAMS.q}
          defaultValue={params.get(ORDER_PARAMS.q) ?? ""}
          placeholder={admin.orders.searchPlaceholder}
          autoComplete="off"
          className={fieldClass}
        />
      </label>
      <label className={labelClass}>
        {admin.orders.payment}
        <select name={ORDER_PARAMS.payment} defaultValue={params.get(ORDER_PARAMS.payment) ?? ""} className={fieldClass}>
          <option value="">{admin.all}</option>
          {PAYMENT_METHOD_IDS.map((id) => (
            <option key={id} value={id}>
              {PAYMENT_METHOD_SHORT_LABELS[id]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        {admin.orders.shipping}
        <select name={ORDER_PARAMS.shipping} defaultValue={params.get(ORDER_PARAMS.shipping) ?? ""} className={fieldClass}>
          <option value="">{admin.all}</option>
          {SHIPPING_METHODS.map((method) => (
            <option key={method.id} value={method.id}>
              {SHIPPING_METHOD_LABELS[method.id]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        {admin.sort}
        <select name={ORDER_PARAMS.sort} defaultValue={params.get(ORDER_PARAMS.sort) ?? "newest"} className={fieldClass}>
          {ORDER_SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {admin.orders.sorts[option]}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
        <button type="submit" className="btn-primary min-h-11 flex-1 lg:flex-none">
          {admin.filter}
        </button>
        {hasFilters && (
          <Link to={clearHref} className="btn-secondary min-h-11 flex-1 px-4 lg:flex-none">
            {admin.clear}
          </Link>
        )}
      </div>
    </Form>
  );
}
