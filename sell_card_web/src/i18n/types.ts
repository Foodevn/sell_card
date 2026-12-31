import type { admin } from "./vi/admin";
import type { errors } from "./vi/errors";
import type { shop } from "./vi/shop";

// Bản tiếng Việt là chuẩn: các ngôn ngữ khác phải có đủ từng mục với đúng kiểu này.

/** Câu chữ của cửa hàng và phần dùng chung. */
export type Messages = typeof shop;
/** Như Messages, thêm mục `admin` cho trang quản trị. */
export type AdminMessages = typeof admin;
/** Câu lỗi server trả về (API, kiểm tra tham số trên URL). */
export type ErrorMessages = typeof errors;

/**
 * Câu lỗi chưa chọn ngôn ngữ. models/dto và services không biết người dùng đang xem tiếng gì nên trả về hàm này,
 * nơi trả lời cho người dùng mới lấy câu: API qua lib/error-response.ts, trang thì `error(await getErrorMessages())`.
 */
export type ErrorText = (t: ErrorMessages) => string;
