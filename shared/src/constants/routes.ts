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
  // ---- Do server xử lý, không phải trang React (server/src/routes/auth.routes.ts)
  /** Link xác minh trong email trỏ về đây: /auth/confirm?token=... */
  authConfirm: "/auth/confirm",
  /** Mở trang đăng nhập của Google / Facebook, xong quay lại `next`. */
  authProvider: (provider: string, next: string) => `/auth/${provider}?next=${encodeURIComponent(next)}`,
  admin: "/admin",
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
  /** GET: ai đang đăng nhập, có những nút đăng nhập nào. */
  session: "/api/session",
  login: "/api/auth/login",
  signup: "/api/auth/signup",
  logout: "/api/auth/logout",
  forgotPassword: "/api/auth/forgot-password",
  /** POST { token }: link còn dùng được không, của tài khoản nào. */
  checkResetToken: "/api/auth/reset-password/check",
  resetPassword: "/api/auth/reset-password",
  /** GET: mọi dữ liệu của trang chủ. */
  home: "/api/home",
  cards: "/api/cards",
  /** GET: lựa chọn trong bộ lọc danh mục, kèm số sản phẩm. */
  cardFacets: "/api/cards/facets",
  /** GET: chi tiết sản phẩm, các bản in khác, thẻ cùng set. */
  card: (id: string) => `/api/cards/${encodeURIComponent(id)}`,
  /** POST: đặt đơn (khách vãng lai hoặc đã đăng nhập). */
  orders: "/api/orders",
  orderLookup: "/api/orders/lookup",
  /** GET: trang đặt hàng thành công. */
  orderConfirmation: (code: string) => `/api/orders/${encodeURIComponent(code)}/confirmation`,
  /** GET: đơn của người đang đăng nhập. */
  accountOrders: "/api/account/orders",
  /** POST: giá và tình trạng hiện tại của các món trong giỏ. */
  cartCheck: "/api/cart/check",
  /** GET: danh sách đơn kèm số đơn theo trạng thái (nhân viên). */
  adminOrders: "/api/admin/orders",
  /** GET: chi tiết đơn. PATCH: đổi trạng thái đơn (nhân viên). */
  adminOrder: (code: string) => `/api/admin/orders/${encodeURIComponent(code)}`,
  /** PATCH: đã nhận tiền / đã hoàn tiền (nhân viên). */
  adminOrderPayment: (code: string) => `/api/admin/orders/${encodeURIComponent(code)}/payment`,
  /** GET: danh sách. POST: thêm sản phẩm (nhân viên). */
  adminProducts: "/api/admin/products",
  /** GET: loại sản phẩm, set, độ hiếm để chọn trong form (nhân viên). */
  adminProductOptions: "/api/admin/product-options",
  /** GET: chi tiết. PUT: sửa thông tin. PATCH: ẩn / mở bán (nhân viên). */
  adminProduct: (id: string) => `/api/admin/products/${encodeURIComponent(id)}`,
  /** PUT: thêm tình trạng, đổi giá, ẩn / mở bán một tình trạng (nhân viên). */
  adminProductListings: (id: string) => `/api/admin/products/${encodeURIComponent(id)}/listings`,
  /** POST: nhập hàng, điều chỉnh kho (nhân viên). */
  adminProductStock: (id: string) => `/api/admin/products/${encodeURIComponent(id)}/stock`,
  /** POST: tải ảnh lên (multipart, trường "file"). DELETE: xóa ảnh (nhân viên). */
  adminProductImage: (id: string) => `/api/admin/products/${encodeURIComponent(id)}/image`,
  /** PATCH: tên và ngày phát hành của set (nhân viên). */
  adminSet: (id: number) => `/api/admin/sets/${id}`,
  /** GET: danh sách người dùng (nhân viên). */
  adminUsers: "/api/admin/users",
  /** GET: chi tiết kèm đơn hàng. PATCH: đổi vai trò (quản trị), khóa / mở khóa (nhân viên). */
  adminUser: (id: string) => `/api/admin/users/${encodeURIComponent(id)}`,
  /** POST: gửi email đặt lại mật khẩu cho người dùng (nhân viên). */
  adminUserPasswordReset: (id: string) => `/api/admin/users/${encodeURIComponent(id)}/password-reset`,
} as const;
