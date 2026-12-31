import { useMemo } from "react";

import { useAdminMessages } from "#i18n";
import { API_ROUTES } from "@/constants/routes";
import type { AdminMessages } from "@/i18n/types";
import type { CreateProductDto, ProductInfoDto, SaveListingDto, StockChangeDto, UpdateSetDto } from "@/models/dto/product.dto";

// Thao tác quản trị sản phẩm: gọi API /api/admin/products/**. Server kiểm tra quyền và dữ liệu, trả câu lỗi
// theo ngôn ngữ đang xem.
// Sửa xong thì component gọi router.refresh() để trang (Server Component) đọc lại dữ liệu mới.

type AdminText = AdminMessages["admin"];

export type ProductActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

async function send<T = unknown>(
  text: AdminText,
  url: string,
  method: string,
  body?: unknown,
): Promise<ProductActionResult<T>> {
  const what = text.product.saveFailed;
  const init: RequestInit =
    body === undefined || body instanceof FormData
      ? { method, body }
      : { method, body: JSON.stringify(body), headers: { "Content-Type": "application/json" } };
  try {
    const response = await fetch(url, init);
    const result = (await response.json().catch(() => null)) as { data?: T; error?: string } | null;
    if (response.ok) return { ok: true, data: result?.data as T };
    return { ok: false, error: result?.error ?? text.failedWith(what, response.status) };
  } catch {
    return { ok: false, error: text.offline(what) };
  }
}

const createActions = (text: AdminText) => ({
  create: (product: CreateProductDto) => send<{ id: string }>(text, API_ROUTES.adminProducts, "POST", product),
  updateInfo: (id: string, info: ProductInfoDto) => send(text, API_ROUTES.adminProduct(id), "PUT", info),
  updateSet: (id: number, set: UpdateSetDto) => send(text, API_ROUTES.adminSet(id), "PATCH", set),
  setActive: (id: string, isActive: boolean) => send(text, API_ROUTES.adminProduct(id), "PATCH", { isActive }),
  saveListing: (id: string, listing: SaveListingDto) => send(text, API_ROUTES.adminProductListings(id), "PUT", listing),
  adjustStock: (id: string, change: StockChangeDto) => send(text, API_ROUTES.adminProductStock(id), "POST", change),
  uploadImage: (id: string, file: File) => {
    const body = new FormData();
    body.set("file", file);
    return send(text, API_ROUTES.adminProductImage(id), "POST", body);
  },
  removeImage: (id: string) => send(text, API_ROUTES.adminProductImage(id), "DELETE"),
});

export function useAdminProductActions() {
  const { admin } = useAdminMessages();
  return useMemo(() => createActions(admin), [admin]);
}
