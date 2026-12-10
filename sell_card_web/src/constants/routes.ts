// Đường dẫn dùng chung, tránh viết cứng chuỗi URL rải rác trong code.
export const ROUTES = {
  home: "/",
  cards: "/cards",
  card: (id: string) => `/cards/${encodeURIComponent(id)}`,
  cart: "/cart",
  checkout: "/checkout",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  admin: "/admin",
  adminUsers: "/admin/users",
  adminUser: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
} as const;

export const API_ROUTES = {
  cards: "/api/cards",
} as const;
