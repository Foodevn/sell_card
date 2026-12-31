import { Router } from "express";

import { orderController } from "../controllers/order.controller";
import { productController } from "../controllers/product.controller";
import { userController } from "../controllers/user.controller";
import { requireStaff } from "../middleware/session";
import { uploadImage } from "../middleware/upload";

// API trang quản trị, gắn ở /api/admin. Mọi route bên dưới chỉ nhân viên / quản trị gọi được (401 / 403);
// ẩn nút ở giao diện không thay được bước này.

export const adminRoutes = Router();

adminRoutes.use(requireStaff);

adminRoutes.get("/orders", orderController.list);
adminRoutes.get("/orders/:code", orderController.detail);
adminRoutes.patch("/orders/:code", orderController.changeStatus);
adminRoutes.patch("/orders/:code/payment", orderController.setPayment);

adminRoutes.get("/product-options", productController.options);
adminRoutes.get("/products", productController.list);
adminRoutes.post("/products", productController.create);
adminRoutes.get("/products/:id", productController.detail);
adminRoutes.put("/products/:id", productController.updateInfo);
adminRoutes.patch("/products/:id", productController.setActive);
adminRoutes.put("/products/:id/listings", productController.saveListing);
adminRoutes.post("/products/:id/stock", productController.adjustStock);
adminRoutes.post("/products/:id/image", uploadImage, productController.uploadImage);
adminRoutes.delete("/products/:id/image", productController.removeImage);
adminRoutes.patch("/sets/:id", productController.updateSet);

adminRoutes.get("/users", userController.list);
adminRoutes.get("/users/:id", userController.detail);
adminRoutes.patch("/users/:id", userController.update);
adminRoutes.post("/users/:id/password-reset", userController.sendPasswordReset);
