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
} as const;

export const API_ROUTES = {
  cards: "/api/cards",
} as const;
