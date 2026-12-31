import "server-only";

import type { Locale } from "./config";
import { errors as en } from "./en/errors";
import type { ErrorMessages } from "./types";
import { errors as vi } from "./vi/errors";

/** Câu lỗi của mọi ngôn ngữ. Trang dùng getErrorMessages() (server.ts), API dùng errorResponse() (lib/error-response.ts). */
export const ERRORS: Record<Locale, ErrorMessages> = { vi, en };
