import { createContext, useContext, type ReactNode } from "react";

import { LOCALE_COOKIE, toLocale, type Locale } from "@shared/i18n/config";
import type { AdminMessages, Messages } from "@shared/i18n/types";

// Câu chữ cho component: const t = useMessages(). Trang quản trị: useAdminMessages(), có thêm mục t.admin.
// Mỗi bộ chữ là một file tải riêng: trình duyệt chỉ tải ngôn ngữ đang xem, và chỉ trang quản trị mới tải chữ quản trị.
// Đổi ngôn ngữ thì ghi cookie rồi tải lại trang (components/layout/language-switch.tsx).

function cookieLocale(): Locale {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${LOCALE_COOKIE}=`));
  return toLocale(cookie?.slice(LOCALE_COOKIE.length + 1));
}

export const locale = cookieLocale();

export async function loadMessages(): Promise<Messages> {
  return locale === "en" ? (await import("@shared/i18n/en/shop")).shop : (await import("@shared/i18n/vi/shop")).shop;
}

export async function loadAdminMessages(): Promise<AdminMessages> {
  return locale === "en" ? (await import("@shared/i18n/en/admin")).admin : (await import("@shared/i18n/vi/admin")).admin;
}

const MessagesContext = createContext<Messages | null>(null);
const AdminMessagesContext = createContext<AdminMessages | null>(null);

export function MessagesProvider({ messages, children }: { messages: Messages; children: ReactNode }) {
  return <MessagesContext value={messages}>{children}</MessagesContext>;
}

export function AdminMessagesProvider({ messages, children }: { messages: AdminMessages; children: ReactNode }) {
  return <AdminMessagesContext value={messages}>{children}</AdminMessagesContext>;
}

function required<T>(messages: T | null, provider: string): T {
  if (messages === null) throw new Error(`Thiếu ${provider} bọc bên ngoài component này.`);
  return messages;
}

export function useMessages(): Messages {
  return required(useContext(MessagesContext), "MessagesProvider (main.tsx)");
}

export function useAdminMessages(): AdminMessages {
  return required(useContext(AdminMessagesContext), "AdminMessagesProvider (layouts/admin-layout.tsx)");
}
