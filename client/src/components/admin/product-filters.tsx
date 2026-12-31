import { Form, Link } from "react-router";

import { PRODUCT_PARAMS, PRODUCT_SORT_OPTIONS } from "@shared/constants/admin-products";
import { GAME_CODES, GAME_LABELS } from "@shared/constants/games";
import { PRODUCT_TYPES } from "@shared/constants/products";
import { ROUTES } from "@shared/constants/routes";
import { useAdminMessages } from "@/i18n/messages";

// Bộ lọc sản phẩm: form GET (chạy cả khi chưa tải JavaScript). Giữ nhóm lọc nhanh đang chọn, về trang 1.

const fieldClass = "min-h-11 w-full border border-rule bg-cell px-3 text-base font-normal";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";

export function ProductFilters({ params }: { params: URLSearchParams }) {
  const t = useAdminMessages();
  const value = (name: string) => params.get(name) ?? "";
  const state = value(PRODUCT_PARAMS.state);
  const hasFilters = [PRODUCT_PARAMS.q, PRODUCT_PARAMS.type, PRODUCT_PARAMS.game, PRODUCT_PARAMS.state].some(value);

  return (
    <Form
      key={params.toString()}
      action={ROUTES.adminProducts}
      role="search"
      className="grid gap-3 border-b border-rule px-4 py-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_11rem_11rem_11rem_auto] lg:items-end"
    >
      {state && <input type="hidden" name={PRODUCT_PARAMS.state} value={state} />}
      <label className={`${labelClass} sm:col-span-3 lg:col-span-1`}>
        {t.admin.search}
        <input
          type="search"
          name={PRODUCT_PARAMS.q}
          defaultValue={value(PRODUCT_PARAMS.q)}
          placeholder={t.admin.products.searchPlaceholder}
          autoComplete="off"
          className={fieldClass}
        />
      </label>
      <label className={labelClass}>
        {t.admin.products.type}
        <select name={PRODUCT_PARAMS.type} defaultValue={value(PRODUCT_PARAMS.type)} className={fieldClass}>
          <option value="">{t.admin.all}</option>
          {PRODUCT_TYPES.map((type) => (
            <option key={type} value={type}>
              {t.productTypes[type]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        {t.catalog.game}
        <select name={PRODUCT_PARAMS.game} defaultValue={value(PRODUCT_PARAMS.game)} className={fieldClass}>
          <option value="">{t.admin.all}</option>
          {GAME_CODES.map((game) => (
            <option key={game} value={game}>
              {GAME_LABELS[game]}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        {t.admin.sort}
        <select name={PRODUCT_PARAMS.sort} defaultValue={value(PRODUCT_PARAMS.sort) || "newest"} className={fieldClass}>
          {PRODUCT_SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t.admin.products.sorts[option]}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2 sm:col-span-3 lg:col-span-1">
        <button type="submit" className="btn-primary min-h-11 flex-1 lg:flex-none">
          {t.admin.filter}
        </button>
        {hasFilters && (
          <Link to={ROUTES.adminProducts} className="btn-secondary min-h-11 flex-1 px-4 lg:flex-none">
            {t.admin.clear}
          </Link>
        )}
      </div>
    </Form>
  );
}
