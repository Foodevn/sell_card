import type { CookieOptions, Request, Response } from "express";

import { config } from "../config";
import { SESSION_LIFETIME_MS } from "./tokens";

// Cookie do server ghi: httpOnly nên JavaScript trên trang không đọc được. SameSite=Lax: trang web khác gửi form / fetch
// tới đây thì trình duyệt không kèm cookie.

const SESSION_COOKIE = "sell_card_session";
const OAUTH_COOKIE = "sell_card_oauth";
const OAUTH_MAX_AGE_MS = 10 * 60 * 1000;

const base: CookieOptions = { httpOnly: true, sameSite: "lax", secure: config.isHttps };

/** Đọc một cookie; giá trị hỏng (mã % sai) thì coi như không có. */
export function readCookie(request: Request, name: string): string | undefined {
  for (const part of request.headers.cookie?.split(";") ?? []) {
    const [key, ...rest] = part.split("=");
    if (key.trim() !== name) continue;
    try {
      return decodeURIComponent(rest.join("=").trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export const readSessionCookie = (request: Request) => readCookie(request, SESSION_COOKIE);

export function writeSessionCookie(response: Response, token: string): void {
  response.cookie(SESSION_COOKIE, token, { ...base, path: "/", maxAge: SESSION_LIFETIME_MS });
}

export function clearSessionCookie(response: Response): void {
  response.clearCookie(SESSION_COOKIE, { ...base, path: "/" });
}

/** Dữ liệu giữ trong lúc người dùng ở trang Google / Facebook. */
export interface OAuthAttempt {
  provider: string;
  state: string;
  verifier: string;
  next: string;
}

export function writeOAuthCookie(response: Response, attempt: OAuthAttempt): void {
  response.cookie(OAUTH_COOKIE, JSON.stringify(attempt), { ...base, path: "/auth", maxAge: OAUTH_MAX_AGE_MS });
}

/** Đọc rồi xóa: mỗi lần đăng nhập chỉ dùng được một lần. */
export function takeOAuthCookie(request: Request, response: Response): Partial<OAuthAttempt> {
  response.clearCookie(OAUTH_COOKIE, { ...base, path: "/auth" });
  try {
    const value: unknown = JSON.parse(readCookie(request, OAUTH_COOKIE) ?? "{}");
    return typeof value === "object" && value !== null ? value : {};
  } catch {
    return {};
  }
}
