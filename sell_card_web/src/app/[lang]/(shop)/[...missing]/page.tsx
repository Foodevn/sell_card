import { notFound } from "next/navigation";

// Trang này luôn báo 404 nên không có gì để Next kiểm tra "chuyển trang tức thì" (chỉ chạy ở npm run dev).
export const instant = false;

// Đường dẫn không khớp trang nào: hiện not-found.tsx trong khung của shop, đúng ngôn ngữ đang xem
// (không có file này thì Next hiện trang 404 trống, tiếng Anh).
export default function MissingPage() {
  notFound();
}
