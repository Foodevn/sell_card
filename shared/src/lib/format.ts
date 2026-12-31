// Hàm nhỏ dùng chung cho server và client. Cách viết tiền, ngày tháng theo ngôn ngữ nằm ở i18n/format.ts (t.format).

/** "0900123456" -> "0900 123 456" (số đã chuẩn hoá 10 chữ số; dạng khác giữ nguyên). */
export function formatPhone(phone: string): string {
  return phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");
}

/** Ghép class, bỏ giá trị rỗng. */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
