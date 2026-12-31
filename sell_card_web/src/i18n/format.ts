import type { Locale } from "./config";

// Cách viết tiền, ngày, tháng theo từng ngôn ngữ. Dùng qua messages: t.format.vnd(price).
// Tên tháng tiếng Anh viết sẵn ở đây, không lấy từ Intl: bản Intl của Node và của trình duyệt có thể khác nhau
// ("Sep" / "Sept"), làm HTML server và trình duyệt lệch nhau lúc hydrate.

export interface Formatters {
  /** 3500000 -> "3.500.000đ" | "₫3,500,000" */
  vnd(value: number): string;
  /** 3500000 -> "3.500.000" | "3,500,000" (giá trị điền sẵn trong ô nhập). */
  number(value: number): string;
  /** 0.005 -> "0,5%" | "0.5%" */
  percent(rate: number): string;
  /** Nhãn trục giá: "3,5 tr" / "350k" | "3.5M" / "350k" */
  axisPrice(value: number, inMillions: boolean): string;
  /** "2026-12-19" -> "19/12/2026" | "19 Dec 2026" */
  date(isoDate: string): string;
  /** "2026-12-19" -> "19/12" | "19 Dec" */
  dayMonth(isoDate: string): string;
  /** "2026-12-09T07:05:00.000Z" -> "14:05 09/12/2026" | "9 Dec 2026, 14:05" (giờ Việt Nam). */
  dateTime(isoDateTime: string): string;
  /** "2026-07" -> "T7" | "Jul" (nhãn trục tháng). */
  monthShort(month: string): string;
  /** "2026-07" -> "7/2026" | "Jul 2026" */
  monthYear(month: string): string;
  /** "2026-07" -> "Tháng 7/2026" | "July 2026" */
  monthLong(month: string): string;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const vietnamTime = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Ho_Chi_Minh",
});

/** Ngày giờ theo giờ Việt Nam, tách sẵn từng phần có đủ hai chữ số. */
function vietnamParts(isoDateTime: string): Record<string, string> {
  return Object.fromEntries(vietnamTime.formatToParts(new Date(isoDateTime)).map((part) => [part.type, part.value]));
}

export function createFormat(locale: Locale): Formatters {
  const numbers = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 1 });
  const number = (value: number) => numbers.format(value);

  if (locale === "vi") {
    return {
      vnd: (value) => `${number(value)}đ`,
      number,
      percent: (rate) => `${number(rate * 100)}%`,
      axisPrice: (value, inMillions) => (inMillions ? `${number(value / 1_000_000)} tr` : `${number(Math.round(value / 1_000))}k`),
      date: (isoDate) => isoDate.split("-").reverse().join("/"),
      dayMonth: (isoDate) => isoDate.slice(5).split("-").reverse().join("/"),
      dateTime: (isoDateTime) => {
        const { day, month, year, hour, minute } = vietnamParts(isoDateTime);
        return `${hour}:${minute} ${day}/${month}/${year}`;
      },
      monthShort: (month) => `T${Number(month.slice(5, 7))}`,
      monthYear: (month) => `${Number(month.slice(5, 7))}/${month.slice(0, 4)}`,
      monthLong: (month) => `Tháng ${Number(month.slice(5, 7))}/${month.slice(0, 4)}`,
    };
  }

  const monthName = (month: string | number) => MONTHS[Number(month) - 1] ?? "";
  const dayMonth = (day: string, month: string) => `${Number(day)} ${monthName(month).slice(0, 3)}`;
  return {
    vnd: (value) => `₫${number(value)}`,
    number,
    percent: (rate) => `${number(rate * 100)}%`,
    axisPrice: (value, inMillions) => (inMillions ? `${number(value / 1_000_000)}M` : `${number(Math.round(value / 1_000))}k`),
    date: (isoDate) => {
      const [year, month, day] = isoDate.split("-");
      return `${dayMonth(day, month)} ${year}`;
    },
    dayMonth: (isoDate) => dayMonth(isoDate.slice(8, 10), isoDate.slice(5, 7)),
    dateTime: (isoDateTime) => {
      const { day, month, year, hour, minute } = vietnamParts(isoDateTime);
      return `${dayMonth(day, month)} ${year}, ${hour}:${minute}`;
    },
    monthShort: (month) => monthName(month.slice(5, 7)).slice(0, 3),
    monthYear: (month) => `${monthName(month.slice(5, 7)).slice(0, 3)} ${month.slice(0, 4)}`,
    monthLong: (month) => `${monthName(month.slice(5, 7))} ${month.slice(0, 4)}`,
  };
}
