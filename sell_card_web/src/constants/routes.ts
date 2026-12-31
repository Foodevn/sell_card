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
  /** POST ngay sau khi đăng nhập: tài khoản có đúng khu vực (khách / quản trị) không. */
  authCheck: "/auth/check",
  /** POST để khách đăng xuất (phiên quản trị giữ nguyên). */
  authSignOut: "/auth/signout",
  admin: "/admin",
  /** Đăng nhập riêng cho nhân viên / quản trị, không dùng chung phiên với khách. */
  adminLogin: "/admin/login",
  adminLoginNext: (next: string) => `/admin/login?next=${encodeURIComponent(next)}`,
  /** POST để nhân viên đăng xuất (phiên khách giữ nguyên). */
  adminSignOut: "/auth/signout/admin",
  adminOrders: "/admin/orders",
  adminOrder: (code: string) => `/admin/orders/${encodeURIComponent(code)}`,
  adminPackingSlip: (code: string) => `/admin/orders/${encodeURIComponent(code)}/packing-slip`,
  adminProducts: "/admin/products",
  adminProductNew: "/admin/products/new",
  adminProduct: (id: string) => `/admin/products/${encodeURIComponent(id)}`,
  adminUsers: "/admin/users",
  adminUser: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
} as const;

export const API_ROUTES = {
  cards: "/api/cards",
  /** POST: đặt đơn (khách vãng lai hoặc đã đăng nhập). */
  orders: "/api/orders",
  orderLookup: "/api/orders/lookup",
  /** POST: giá và tình trạng hiện tại của các món trong giỏ. */
  cartCheck: "/api/cart/check",
  /** PATCH: đổi trạng thái đơn (nhân viên). */
  adminOrder: (code: string) => `/api/admin/orders/${encodeURIComponent(code)}`,
  /** PATCH: đã nhận tiền / đã hoàn tiền (nhân viên). */
  adminOrderPayment: (code: string) => `/api/admin/orders/${encodeURIComponent(code)}/payment`,
  /** POST: thêm sản phẩm (nhân viên). */
  adminProducts: "/api/admin/products",
  /** PUT: sửa thông tin. PATCH: ẩn / mở bán (nhân viên). */
  adminProduct: (id: string) => `/api/admin/products/${encodeURIComponent(id)}`,
  /** PUT: thêm tình trạng, đổi giá, ẩn / mở bán một tình trạng (nhân viên). */
  adminProductListings: (id: string) => `/api/admin/products/${encodeURIComponent(id)}/listings`,
  /** POST: nhập hàng, điều chỉnh kho (nhân viên). */
  adminProductStock: (id: string) => `/api/admin/products/${encodeURIComponent(id)}/stock`,
  /** POST: tải ảnh lên (multipart, trường "file"). DELETE: xóa ảnh (nhân viên). */
  adminProductImage: (id: string) => `/api/admin/products/${encodeURIComponent(id)}/image`,
  /** PATCH: tên và ngày phát hành của set (nhân viên). */
  adminSet: (id: number) => `/api/admin/sets/${id}`,
  /** PATCH: đổi vai trò (quản trị), khóa / mở khóa (nhân viên). */
  adminUser: (id: string) => `/api/admin/users/${encodeURIComponent(id)}`,
  /** POST: gửi email đặt lại mật khẩu cho người dùng (nhân viên). */
  adminUserPasswordReset: (id: string) => `/api/admin/users/${encodeURIComponent(id)}/password-reset`,
} as const;
