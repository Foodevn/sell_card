import { useOptimistic, useTransition } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { CATALOG_PARAMS, type CatalogParam } from "@shared/constants/catalog";

/**
 * Đọc / đổi bộ lọc của trang danh mục trên URL (?game=pokemon&cond=NM...).
 * Đổi URL trong transition: ô tick đổi ngay (optimistic), lưới cập nhật khi server trả về.
 * Mọi thay đổi bộ lọc / sắp xếp đều đưa về trang 1.
 */
export function useCatalogParams() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setOptimisticQuery] = useOptimistic(searchParams.toString());

  const params = new URLSearchParams(query);

  function commit(mutate: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(query);
    mutate(next);
    next.delete(CATALOG_PARAMS.page);
    const nextQuery = next.toString();
    startTransition(async () => {
      setOptimisticQuery(nextQuery);
      await navigate({ search: nextQuery }, { replace: true, preventScrollReset: true });
    });
  }

  return {
    params,
    isPending,
    has: (name: CatalogParam, value: string) => params.getAll(name).includes(value),
    toggle: (name: CatalogParam, value: string) =>
      commit((next) => {
        const values = next.getAll(name);
        next.delete(name);
        const updated = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
        updated.forEach((item) => next.append(name, item));
      }),
    set: (name: CatalogParam, value: string | null) =>
      commit((next) => {
        if (value) next.set(name, value);
        else next.delete(name);
      }),
    setMany: (values: Partial<Record<CatalogParam, string | null>>) =>
      commit((next) => {
        for (const [name, value] of Object.entries(values)) {
          if (value) next.set(name, value);
          else next.delete(name);
        }
      }),
  };
}
