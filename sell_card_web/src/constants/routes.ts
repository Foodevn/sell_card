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
  signup: "/signup",
  forgotPassword: "/forgot-password",
  admin: "/admin",
  adminOrders: "/admin/orders",
  adminOrder: (code: string) => `/admin/orders/${encodeURIComponent(code)}`,
  adminPackingSlip: (code: string) => `/admin/orders/${encodeURIComponent(code)}/packing-slip`,
  adminUsers: "/admin/users",
  adminUser: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
} as const;

export const API_ROUTES = {
  cards: "/api/cards",
  orderLookup: "/api/orders/lookup",
} as const;
