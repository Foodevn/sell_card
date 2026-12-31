// Kiểm tra dữ liệu nhập dùng chung (thanh toán, đăng nhập, đăng ký). Chạy được ở cả server và client.

/** Số di động Việt Nam: 10 số, đầu 03/05/07/08/09 (hoặc +84 thay cho số 0). */
const PHONE_PATTERN = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN_LENGTH = 8;
/** bcrypt chỉ đọc 72 byte đầu của mật khẩu: dài hơn thì từ chối, không lặng lẽ cắt bớt. */
export const PASSWORD_MAX_BYTES = 72;

/** Bỏ khoảng trắng, dấu chấm, gạch ngang người dùng hay gõ: "090 123 4567" -> "0901234567". */
export function normalizePhone(value: string): string {
  return value.replace(/[\s.-]/g, "");
}

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(normalizePhone(value));
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** "3.500.000", "3,500,000", "3 500 000đ" -> 3500000. Rỗng hoặc không phải số nguyên thì null. */
export function parseVndInput(value: string): number | null {
  const digits = value.replace(/[.\s,đ₫]/gi, "");
  return /^\d+$/.test(digits) ? Number(digits) : null;
}
