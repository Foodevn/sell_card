"use client";

import { createContext, useContext } from "react";

import type { AdminMessages, Messages } from "./types";

// Bản chạy trong Client Component của "#i18n". Câu chữ do provider ở layout truyền xuống (provider.tsx).

export const MessagesContext = createContext<Messages | null>(null);
export const AdminMessagesContext = createContext<AdminMessages | null>(null);

function required<T>(messages: T | null, provider: string): T {
  if (messages === null) throw new Error(`Thiếu ${provider} bọc bên ngoài component này.`);
  return messages;
}

export function useMessages(): Messages {
  return required(useContext(MessagesContext), "MessagesProvider (app/[lang]/layout.tsx)");
}

export function useAdminMessages(): AdminMessages {
  return required(useContext(AdminMessagesContext), "AdminMessagesProvider (layouts/admin-layout.tsx)");
}
