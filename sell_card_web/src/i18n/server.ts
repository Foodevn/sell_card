import "server-only";

import { lang } from "next/root-params";
import { cache } from "react";

import { toLocale, type Locale } from "./config";
import { admin as enAdmin } from "./en/admin";
import { shop as enShop } from "./en/shop";
import { ERRORS } from "./errors";
import type { AdminMessages, ErrorMessages, Messages } from "./types";
import { admin as viAdmin } from "./vi/admin";
import { shop as viShop } from "./vi/shop";

// Câu chữ cho Server Component async, generateMetadata: const t = await getMessages();
// Component không async (cả server lẫn client) thì gọi useMessages() từ "#i18n".
// Ngôn ngữ là đoạn [lang] đầu đường dẫn nội bộ, do proxy chọn theo cookie (src/proxy.ts).
// Route Handler không có [lang]: dùng lib/error-response.ts.

const SHOP: Record<Locale, Messages> = { vi: viShop, en: enShop };
const ADMIN: Record<Locale, AdminMessages> = { vi: viAdmin, en: enAdmin };

export const getLocale = cache(async (): Promise<Locale> => toLocale(await lang()));

export const getMessages = cache(async (): Promise<Messages> => SHOP[await getLocale()]);

export const getAdminMessages = cache(async (): Promise<AdminMessages> => ADMIN[await getLocale()]);

export const getErrorMessages = cache(async (): Promise<ErrorMessages> => ERRORS[await getLocale()]);
