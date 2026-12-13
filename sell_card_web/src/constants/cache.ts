// Tag cache dùng chung (Next.js "use cache" + cacheTag / revalidateTag).
//
// catalog: toàn bộ danh mục (sản phẩm, listing, tồn kho, lịch sử giá) do repositories/card.repository.ts đọc.
// Mọi thao tác làm đổi giá hoặc tồn kho (đặt đơn, đổi trạng thái đơn, sửa sản phẩm) phải gọi
//   revalidateTag(CACHE_TAGS.catalog, "max")
// trong Route Handler / Server Function sau khi ghi xong (Next 16: bắt buộc tham số thứ 2).
export const CACHE_TAGS = {
  catalog: "catalog",
} as const;
