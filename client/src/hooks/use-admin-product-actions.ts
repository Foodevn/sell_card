import { useMemo } from "react";

import { API_ROUTES } from "@shared/constants/routes";
import type { AdminMessages } from "@shared/i18n/types";
import type { CreateProductDto, ProductInfoDto, SaveListingDto, StockChangeDto, UpdateSetDto } from "@shared/models/dto/product.dto";
import { useAdminMessages } from "@/i18n/messages";

import { sendAdmin, type AdminResult } from "./admin-api";

export type ProductActionResult = AdminResult;

/** Thao tác quản trị sản phẩm: thông tin, giá, tồn kho, ảnh, set. */
const createActions = (text: AdminMessages["admin"]) => ({
  create: (product: CreateProductDto) => sendAdmin<{ id: string }>(text, text.product.saveFailed, API_ROUTES.adminProducts, "POST", product),
  updateInfo: (id: string, info: ProductInfoDto) => sendAdmin(text, text.product.saveFailed, API_ROUTES.adminProduct(id), "PUT", info),
  updateSet: (id: number, set: UpdateSetDto) => sendAdmin(text, text.product.saveFailed, API_ROUTES.adminSet(id), "PATCH", set),
  setActive: (id: string, isActive: boolean) => sendAdmin(text, text.product.saveFailed, API_ROUTES.adminProduct(id), "PATCH", { isActive }),
  saveListing: (id: string, listing: SaveListingDto) => sendAdmin(text, text.product.saveFailed, API_ROUTES.adminProductListings(id), "PUT", listing),
  adjustStock: (id: string, change: StockChangeDto) => sendAdmin(text, text.product.saveFailed, API_ROUTES.adminProductStock(id), "POST", change),
  uploadImage: (id: string, file: File) => {
    const body = new FormData();
    body.set("file", file);
    return sendAdmin(text, text.product.saveFailed, API_ROUTES.adminProductImage(id), "POST", body);
  },
  removeImage: (id: string) => sendAdmin(text, text.product.saveFailed, API_ROUTES.adminProductImage(id), "DELETE"),
});

export function useAdminProductActions() {
  const { admin } = useAdminMessages();
  return useMemo(() => createActions(admin), [admin]);
}
