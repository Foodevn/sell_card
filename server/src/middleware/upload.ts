import type { RequestHandler } from "express";
import multer from "multer";

import { MAX_IMAGE_BYTES } from "@shared/constants/admin-products";

import { sendError } from "../lib/respond";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5 } }).single("file");

/** Đọc ảnh trong trường "file" vào request.file, chặn file quá lớn ngay khi đang nhận. */
export const uploadImage: RequestHandler = (request, response, next) => {
  upload(request, response, (error: unknown) => {
    if (!error) return next();
    const tooLarge = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
    sendError(request, response, 400, (t) => (tooLarge ? t.product.imageTooLarge(MAX_IMAGE_BYTES / 1024 / 1024) : t.product.chooseImage));
  });
};
