import type { ErrorText } from "@shared/i18n/types";
import { safeNextPath } from "@shared/lib/safe-next";
import { isValidEmail, isValidPhone, normalizePhone, PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH } from "@shared/lib/validation";

import type { ParseResult } from "./card.dto";

// Dữ liệu gửi lên các API /api/auth/**. Câu báo lỗi giống form ở client (client/src/components/auth).

export interface LoginDto {
  email: string;
  password: string;
  /** Trang mở sau khi đăng nhập; dùng trong link xác minh nếu phải gửi lại. */
  next: string;
}

export interface SignUpDto extends LoginDto {
  fullName: string;
  /** Dạng 0901234567. */
  phone: string | null;
  marketing: boolean;
}

export interface ResetPasswordDto {
  token: string;
  password: string;
}

const fail = (error: ErrorText) => ({ ok: false, error }) as const;

const asRecord = (value: unknown) => (typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {});
const trimmed = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function parseEmail(input: unknown): ParseResult<string> {
  const email = trimmed(asRecord(input).email).toLowerCase();
  if (!isValidEmail(email) || email.length > 255) return fail((t) => t.validation.email);
  return { ok: true, data: email };
}

function parseNewPassword(value: unknown): ParseResult<string> {
  const password = typeof value === "string" ? value : "";
  if (password.length < PASSWORD_MIN_LENGTH) return fail((t) => t.auth.passwordShort(PASSWORD_MIN_LENGTH));
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return fail((t) => t.auth.passwordLong);
  return { ok: true, data: password };
}

export function parseLogin(input: unknown): ParseResult<LoginDto> {
  const email = parseEmail(input);
  if (!email.ok) return email;
  const { password, next } = asRecord(input);
  if (typeof password !== "string" || !password) return fail((t) => t.auth.credentials);
  return { ok: true, data: { email: email.data, password, next: safeNextPath(next) } };
}

export function parseSignUp(input: unknown): ParseResult<SignUpDto> {
  const body = asRecord(input);
  const fullName = trimmed(body.fullName).replace(/\s+/g, " ");
  if (!fullName) return fail((t) => t.auth.fullNameMissing);
  if (fullName.length > 150) return fail((t) => t.order.tooLong(t.order.fullName, 150));
  const email = parseEmail(input);
  if (!email.ok) return email;
  const phone = trimmed(body.phone);
  if (phone && !isValidPhone(phone)) return fail((t) => t.validation.phone);
  const password = parseNewPassword(body.password);
  if (!password.ok) return password;
  return {
    ok: true,
    data: {
      fullName,
      email: email.data,
      phone: phone ? normalizePhone(phone).replace(/^\+84/, "0") : null,
      password: password.data,
      marketing: body.marketing === true,
      next: safeNextPath(body.next),
    },
  };
}

export function parseResetToken(input: unknown): ParseResult<string> {
  const token = trimmed(asRecord(input).token);
  return token ? { ok: true, data: token } : fail((t) => t.auth.resetLinkInvalid);
}

export function parseResetPassword(input: unknown): ParseResult<ResetPasswordDto> {
  const token = parseResetToken(input);
  if (!token.ok) return token;
  const password = parseNewPassword(asRecord(input).password);
  if (!password.ok) return password;
  return { ok: true, data: { token: token.data, password: password.data } };
}
