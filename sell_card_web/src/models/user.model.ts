import type { SignUpMethod, UserRole, UserStatus } from "@/constants/users";

// Model: người dùng như lưu trong database (docs/spec.md: bảng `profiles`, gắn với tài khoản Supabase Auth).
// Số đơn và tổng chi do view `user_overview` tính từ bảng `orders` (tổng chi chỉ tính đơn đã giao).
export interface User {
  id: string;
  fullName: string;
  /** null với tài khoản đăng ký bằng số điện thoại chưa thêm email. */
  email: string | null;
  /** Đã chuẩn hoá (0901234567); null nếu chưa có. */
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  signUpMethod: SignUpMethod;
  /** Đồng ý nhận email khi mở bán set mới. */
  marketingOptIn: boolean;
  orderCount: number;
  totalSpentVnd: number;
  createdAt: Date;
  /** null nếu chưa đăng nhập lần nào (vd. chưa xác minh email). */
  lastSignInAt: Date | null;
  /** Ghi chú nội bộ của shop, khách không thấy. */
  note: string | null;
}
