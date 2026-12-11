// Hàm định dạng dùng chung cho server và client.

const vndFormatter = new Intl.NumberFormat("vi-VN");

/** 3500000 -> "3.500.000đ" (cách ghi giá quen thuộc của shop Việt). */
export function formatVnd(value: number): string {
  return `${vndFormatter.format(value)}đ`;
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

/** "2026-12-19" -> "19/12/2026" */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00+07:00`));
}

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Ho_Chi_Minh",
});

/** "2026-12-09T07:05:00.000Z" -> "14:05 09/12/2026" (giờ Việt Nam). */
export function formatDateTime(isoDateTime: string): string {
  const parts = Object.fromEntries(
    dateTimeFormatter.formatToParts(new Date(isoDateTime)).map((part) => [part.type, part.value]),
  );
  return `${parts.hour}:${parts.minute} ${parts.day}/${parts.month}/${parts.year}`;
}

/** "2026-07" -> "T7" (nhãn trục tháng của biểu đồ giá). */
export function formatMonthShort(month: string): string {
  return `T${Number(month.slice(5, 7))}`;
}

/** "0900123456" -> "0900 123 456" (số đã chuẩn hoá 10 chữ số; dạng khác giữ nguyên). */
export function formatPhone(phone: string): string {
  return phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");
}

/** Ghép class, bỏ giá trị rỗng. */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
