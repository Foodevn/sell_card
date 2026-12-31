// Ảnh sản phẩm tải lên được server thu nhỏ thành nhiều cỡ WebP (server/src/lib/images.ts), tên file
// <mã>-<bề rộng>.webp. Database chỉ lưu URL cỡ lớn nhất, các cỡ còn lại suy ra từ tên file.

export const IMAGE_WIDTHS = [160, 400, 900] as const;
export const LARGEST_IMAGE_WIDTH = IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];

export const UPLOADS_PATH = "/uploads";

const RESIZED = new RegExp(`^(${UPLOADS_PATH}/.+)-${LARGEST_IMAGE_WIDTH}\\.webp$`);

/** URL của mọi cỡ, nhỏ trước; mảng rỗng nếu ảnh không do server thu nhỏ (vd. ảnh từ địa chỉ khác). */
export function resizedImageUrls(url: string): Array<{ width: number; url: string }> {
  const base = RESIZED.exec(url)?.[1];
  return base ? IMAGE_WIDTHS.map((width) => ({ width, url: `${base}-${width}.webp` })) : [];
}

/** Giá trị `srcset` cho thẻ img. */
export function imageSrcSet(url: string): string | undefined {
  return resizedImageUrls(url).map((image) => `${image.url} ${image.width}w`).join(", ") || undefined;
}
