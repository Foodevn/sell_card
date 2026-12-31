"use client";

import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";

import type { Locale } from "./config";

// Đưa câu chữ xuống Client Component. Mỗi bộ chữ là một file tải riêng (dynamic), nên trình duyệt chỉ tải bộ chữ của
// ngôn ngữ đang xem, và chỉ trang quản trị mới tải bộ chữ quản trị.

type Providers = Record<Locale, ComponentType<{ children: ReactNode }>>;

const SHOP: Providers = {
  vi: dynamic(() => import("./vi/shop-provider")),
  en: dynamic(() => import("./en/shop-provider")),
};

const ADMIN: Providers = {
  vi: dynamic(() => import("./vi/admin-provider")),
  en: dynamic(() => import("./en/admin-provider")),
};

export function MessagesProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const Provider = SHOP[locale];
  return <Provider>{children}</Provider>;
}

export function AdminMessagesProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const Provider = ADMIN[locale];
  return <Provider>{children}</Provider>;
}
