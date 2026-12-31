import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { IMAGE_WIDTHS, LARGEST_IMAGE_WIDTH, resizedImageUrls, UPLOADS_PATH } from "@shared/lib/product-image";

import { config } from "../config";

// Ảnh sản phẩm: giải mã thật bằng sharp (không tin tên file hay Content-Type trình duyệt gửi), thu nhỏ thành nhiều cỡ
// WebP rồi lưu vào uploads/products/<id sản phẩm>/. Mã hóa lại nên thông tin kèm ảnh (vị trí GPS...) cũng bị bỏ.

const ACCEPTED_FORMATS: readonly string[] = ["jpeg", "png", "webp"];
/** Chặn ảnh nén nhỏ nhưng bung ra khổng lồ. */
const MAX_PIXELS = 50_000_000;

/** URL (cỡ lớn nhất) của ảnh vừa lưu; null nếu file không phải ảnh JPG, PNG, WebP đọc được. */
export async function saveProductImage(productId: string, bytes: Buffer): Promise<string | null> {
  let versions: Array<{ width: number; data: Buffer }>;
  try {
    const image = sharp(bytes, { limitInputPixels: MAX_PIXELS });
    const { format } = await image.metadata();
    if (!ACCEPTED_FORMATS.includes(format)) return null;
    // autoOrient: ảnh chụp điện thoại ghi hướng xoay trong EXIF.
    const upright = image.autoOrient();
    versions = await Promise.all(
      IMAGE_WIDTHS.map(async (width) => ({
        width,
        data: await upright.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
      })),
    );
  } catch {
    return null;
  }

  // Mỗi lần một tên mới để trình duyệt và CDN không hiện ảnh cũ.
  const folder = `products/${productId}`;
  const name = randomUUID();
  await mkdir(path.join(config.uploadDir, folder), { recursive: true });
  await Promise.all(versions.map(({ width, data }) => writeFile(path.join(config.uploadDir, folder, `${name}-${width}.webp`), data)));
  return `${UPLOADS_PATH}/${folder}/${name}-${LARGEST_IMAGE_WIDTH}.webp`;
}

/** Xóa mọi cỡ của một ảnh do server lưu. Ảnh ở địa chỉ khác thì bỏ qua. */
export async function deleteProductImage(url: string): Promise<void> {
  await Promise.all(
    resizedImageUrls(url).map((image) => rm(path.join(config.uploadDir, image.url.slice(UPLOADS_PATH.length)), { force: true })),
  );
}
