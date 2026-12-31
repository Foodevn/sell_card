import type { Request, RequestHandler, Response } from "express";

import { LOCALE_COOKIE, toLocale, type Locale } from "@shared/i18n/config";
import { errors as en } from "@shared/i18n/en/errors";
import type { ErrorMessages, ErrorText } from "@shared/i18n/types";
import { errors as vi } from "@shared/i18n/vi/errors";

import { readCookie } from "./cookies";

// Dạng trả lời chung của API: { data } khi được, { error } (câu theo ngôn ngữ người dùng đang xem) khi lỗi.

const ERRORS: Record<Locale, ErrorMessages> = { vi, en };

export const localeOf = (request: Request): Locale => toLocale(readCookie(request, LOCALE_COOKIE));

/** @param extra Dữ liệu gửi kèm câu lỗi. */
export function sendError(request: Request, response: Response, status: number, error: ErrorText, extra?: Record<string, unknown>): void {
  response.status(status).json({ error: error(ERRORS[localeOf(request)]), ...extra });
}

type Handler = (request: Request, response: Response) => Promise<void> | void;

/**
 * Bọc một route: lỗi bất ngờ (mất kết nối database, thiếu cấu hình...) ghi log ở server,
 * người dùng chỉ thấy câu chung.
 * @param what Việc đang làm, để ghi log.
 */
export function handle(what: string, handler: Handler, failed: ErrorText = (t) => t.loadFailed): RequestHandler {
  return async (request, response) => {
    try {
      await handler(request, response);
    } catch (error) {
      console.error(`[api] ${what}:`, error);
      if (!response.headersSent) sendError(request, response, 500, failed);
    }
  };
}

/** Tham số trên URL dạng URLSearchParams, để dùng chung hàm kiểm tra với phía client. */
export const queryOf = (request: Request) => new URL(request.originalUrl, "http://localhost").searchParams;
