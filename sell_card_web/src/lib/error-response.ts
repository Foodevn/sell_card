import "server-only";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { LOCALE_COOKIE, toLocale } from "@/i18n/config";
import { ERRORS } from "@/i18n/errors";
import type { ErrorText } from "@/i18n/types";

/**
 * Response lỗi { error } của API, câu lỗi theo ngôn ngữ người gọi đang xem (cookie trình duyệt gửi kèm).
 * Route Handler không có đoạn [lang] nên không dùng được i18n/server.ts. `extra`: dữ liệu gửi kèm câu lỗi.
 */
export async function errorResponse(error: ErrorText, status: number, extra?: Record<string, unknown>): Promise<NextResponse> {
  const locale = toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  return NextResponse.json({ error: error(ERRORS[locale]), ...extra }, { status });
}
