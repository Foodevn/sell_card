// Đường dẫn dùng chung, tránh viết cứng chuỗi URL rải rác trong code.
export const ROUTES = {
  home: "/",
  cards: "/cards",
  card: (id: string) => `/cards/${encodeURIComponent(id)}`,
  cart: "/cart",
  checkout: "/checkout",
  checkoutSuccess: (code: string) => `/checkout/success?code=${encodeURIComponent(code)}`,
  orderLookup: "/orders",
  login: "/login",
  /** Trang đăng nhập, đăng nhập xong quay lại `next` (chỉ nhận đường dẫn nội bộ bắt đầu bằng "/"). */
  loginNext: (next: string) => `/login?next=${encodeURIComponent(next)}`,
  signup: "/signup",
  forgotPassword: "/forgot-password",
  /** Đặt mật khẩu mới sau khi bấm link trong email quên mật khẩu. */
  resetPassword: "/reset-password",
  /** Đơn hàng của người đang đăng nhập. */
  accountOrders: "/account/orders",
  /** Supabase Auth chuyển về đây sau khi đăng nhập Google / Facebook (đổi code lấy phiên). */
  authCallback: "/auth/callback",
  /** Link trong email (xác minh tài khoản, quên mật khẩu) trỏ về đây (verifyOtp bằng token_hash). */
  authConfirm: "/auth/confirm",
  /** POST để đăng xuất. */
  authSignOut: "/auth/signout",
  admin: "/admin",
  adminOrders: "/admin/orders",
  adminOrder: (code: string) => `/admin/orders/${encodeURIComponent(code)}`,
  adminPackingSlip: (code: string) => `/admin/orders/${encodeURIComponent(code)}/packing-slip`,
  adminUsers: "/admin/users",
  adminUser: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
} as const;

export const API_ROUTES = {
  cards: "/api/cards",
  /** POST: đặt đơn (khách vãng lai hoặc đã đăng nhập). */
  orders: "/api/orders",
  orderLookup: "/api/orders/lookup",
  /** PATCH: đổi trạng thái đơn (nhân viên). */
  adminOrder: (code: string) => `/api/admin/orders/${encodeURIComponent(code)}`,
  /** PATCH: đã nhận tiền / đã hoàn tiền (nhân viên). */
  adminOrderPayment: (code: string) => `/api/admin/orders/${encodeURIComponent(code)}/payment`,
  /** PATCH: đổi vai trò (quản trị), khóa / mở khóa (nhân viên). */
  adminUser: (id: string) => `/api/admin/users/${encodeURIComponent(id)}`,
  /** POST: gửi email đặt lại mật khẩu cho người dùng (nhân viên). */
  adminUserPasswordReset: (id: string) => `/api/admin/users/${encodeURIComponent(id)}/password-reset`,
} as const;
