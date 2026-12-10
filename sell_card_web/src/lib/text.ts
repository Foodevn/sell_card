// Xử lý chữ dùng chung (tìm kiếm, tạo slug). Chạy được ở cả server và client.

/** Chữ thường, bỏ dấu tiếng Việt: "Đặng Tuấn Kiệt" -> "dang tuan kiet" (giống unaccent của Postgres). */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
}
