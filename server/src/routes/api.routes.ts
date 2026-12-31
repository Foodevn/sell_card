import { Router } from "express";

import { authController } from "../controllers/auth.controller";
import { cardController } from "../controllers/card.controller";
import { orderController } from "../controllers/order.controller";
import { requireSignIn } from "../middleware/session";

// API cho khách. Đường dẫn trùng API_ROUTES trong shared/src/constants/routes.ts.

export const apiRoutes = Router();

apiRoutes.get("/session", authController.session);
apiRoutes.post("/auth/signup", authController.signUp);
apiRoutes.post("/auth/login", authController.signIn);
apiRoutes.post("/auth/logout", authController.signOut);
apiRoutes.post("/auth/forgot-password", authController.forgotPassword);
apiRoutes.post("/auth/reset-password/check", authController.checkResetToken);
apiRoutes.post("/auth/reset-password", authController.resetPassword);

apiRoutes.get("/home", cardController.home);
apiRoutes.get("/cards", cardController.list);
apiRoutes.get("/cards/facets", cardController.facets);
apiRoutes.get("/cards/:id", cardController.detail);

apiRoutes.post("/cart/check", orderController.checkCart);
apiRoutes.post("/orders", orderController.place);
apiRoutes.post("/orders/lookup", orderController.lookup);
apiRoutes.get("/orders/:code/confirmation", orderController.confirmation);
apiRoutes.get("/account/orders", requireSignIn, orderController.mine);
