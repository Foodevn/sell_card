// Hành động tài khoản cho form đăng nhập / đăng ký / quên mật khẩu.
//
// CHƯA nối Supabase Auth: mọi hàm trả về lỗi "chưa kết nối", không giả vờ thành công.
// Khi có Supabase (client ở lib/supabase/client.ts theo docs/spec.md), thay thân từng hàm bằng:
//   signInWithPassword -> supabase.auth.signInWithPassword({ email, password })
//   sendPhoneOtp       -> supabase.auth.signInWithOtp({ phone })
//   verifyPhoneOtp     -> supabase.auth.verifyOtp({ phone, token, type: "sms" })
//   signUp             -> supabase.auth.signUp({ email, password,
//                           options: { data: { full_name: fullName, phone, marketing_opt_in: marketing } } })
//                         (trigger handle_new_user trong sql/tcg_shop_schema.sql chép các trường này sang bảng `profiles`;
//                          không truyền `phone` ngoài options: đó là số đăng nhập OTP, không phải số liên hệ)
//   signInWithProvider -> supabase.auth.signInWithOAuth({ provider })
//   sendPasswordReset  -> supabase.auth.resetPasswordForEmail(email)
// Form không phải sửa: chỉ cần trả { ok: true } hoặc { ok: false, error } như hiện tại.

export type AuthResult = { ok: true } | { ok: false; error: string };

export type OAuthProvider = "google" | "facebook";

export interface SignUpInput {
  fullName: string;
  email: string;
  /** Số đã chuẩn hoá (normalizePhone); không bắt buộc. */
  phone?: string;
  password: string;
  /** Đồng ý nhận email khi mở bán set mới. */
  marketing: boolean;
}

interface AuthActions {
  signInWithPassword(email: string, password: string): Promise<AuthResult>;
  sendPhoneOtp(phone: string): Promise<AuthResult>;
  verifyPhoneOtp(phone: string, code: string): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  signInWithProvider(provider: OAuthProvider): Promise<AuthResult>;
  sendPasswordReset(email: string): Promise<AuthResult>;
}

function notConnected(what: string): AuthResult {
  return {
    ok: false,
    error: `${what}: phần tài khoản chưa nối với máy chủ đăng nhập (Supabase Auth). Thông tin bạn nhập vẫn được giữ trên form.`,
  };
}

const authActions: AuthActions = {
  signInWithPassword: async () => notConnected("Chưa đăng nhập được"),
  sendPhoneOtp: async () => notConnected("Chưa gửi được mã"),
  verifyPhoneOtp: async () => notConnected("Chưa đăng nhập được"),
  signUp: async () => notConnected("Chưa tạo được tài khoản"),
  signInWithProvider: async () => notConnected("Chưa đăng nhập được"),
  sendPasswordReset: async () => notConnected("Chưa gửi được email"),
};

/** Sau này hook này trả thêm phiên đăng nhập hiện tại (user, loading). */
export function useAuth(): AuthActions {
  return authActions;
}
