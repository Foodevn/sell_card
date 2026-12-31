import { Router } from "express";

import { authController } from "../controllers/auth.controller";

// Các địa chỉ mở thẳng trên trình duyệt (không phải API), gắn ở /auth.

export const authRoutes = Router();

authRoutes.use((_request, response, next) => {
  response.set("Cache-Control", "no-store");
  next();
});

authRoutes.get("/confirm", authController.confirmEmail);
authRoutes.get("/:provider", authController.startOAuth);
authRoutes.get("/:provider/callback", authController.finishOAuth);
