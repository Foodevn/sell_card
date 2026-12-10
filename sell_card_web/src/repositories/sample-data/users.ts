import "server-only";

import type { SignUpMethod, UserRole, UserStatus } from "@/constants/users";
import { normalize } from "@/lib/text";
import type { User } from "@/models/user.model";

// Người dùng mẫu cho trang quản trị. Tên là tên tự đặt; email dùng tên miền example.com (dành riêng cho
// ví dụ, không gửi được thư); số điện thoại dạng 0900xxxxxx.
// Thuộc tính được sinh cố định từ thứ tự trong danh sách: lần chạy nào cũng giống nhau.
// Số đơn và tổng chi KHÔNG lưu ở đây: user.repository tính từ đơn mẫu (orders.ts), như một view trong database.

/** Ngày cuối của dữ liệu mẫu: không có ngày đăng ký / đăng nhập nào sau ngày này. */
const SAMPLE_END = Date.UTC(2026, 11, 9);
const CUSTOMERS_FROM = Date.UTC(2026, 2, 1);
const DAY = 86_400_000;

/** Người dùng chưa gồm số đơn, tổng chi (tính từ bảng đơn hàng). */
export type UserRecord = Omit<User, "orderCount" | "totalSpentVnd">;

interface Seed {
  name: string;
  role?: UserRole;
  status?: UserStatus;
  method?: SignUpMethod;
  /** Ngày tham gia cố định (YYYY-MM-DD), cho khách có đơn mẫu: phải trước đơn đầu tiên. */
  joined?: string;
  note?: string;
}

const SEEDS: Seed[] = [
  { name: "Trần Minh Khoa", role: "admin", note: "Chủ shop." },
  { name: "Lê Thu Hà", role: "admin", note: "Quản lý đơn hàng, đổi trả và hoàn tiền." },
  { name: "Phạm Quốc Bảo", role: "staff", note: "Nhập hàng, cập nhật giá và tồn kho." },
  { name: "Võ Ngọc Trâm", role: "staff", note: "Chụp ảnh thẻ, đóng gói." },
  { name: "Đỗ Gia Huy", role: "staff", note: "Trả lời chat Zalo, Messenger." },
  { name: "Nguyễn Minh Anh" },
  { name: "Hoàng Đức Thịnh", note: "Khách sỉ, hay mua booster box; giao hàng dùng hộp cứng." },
  { name: "Bùi Khánh Linh" },
  { name: "Đặng Tuấn Kiệt", status: "locked", note: "Khóa: nhiều tài khoản cùng địa chỉ, gom hàng khi mở bán set hot." },
  { name: "Ngô Bảo Ngọc" },
  { name: "Dương Thành Long" },
  { name: "Lý Hải Yến", status: "unverified", method: "email" },
  { name: "Phan Nhật Minh" },
  { name: "Vũ Thảo Vy" },
  { name: "Trịnh Quang Vinh", note: "Sưu tầm thẻ PSA 10, báo trước khi có slab mới." },
  { name: "Mai Anh Thư" },
  { name: "Huỳnh Tấn Phát", status: "locked", note: "Khóa: bom hàng COD 3 lần liên tiếp." },
  { name: "Cao Thùy Dung" },
  { name: "Tạ Đình Nam" },
  { name: "Lâm Mỹ Duyên", status: "unverified", method: "email" },
  { name: "Châu Gia Bảo" },
  { name: "Hồ Ngọc Hân" },
  { name: "Kiều Minh Tâm" },
  { name: "Lương Quỳnh Như" },
  { name: "Đinh Công Danh" },
  { name: "Tô Hồng Nhung", status: "unverified", method: "email" },
  { name: "Quách Vĩnh Khang" },
  { name: "Nguyễn Thanh Tùng" },
  { name: "Trần Bảo Châu" },
  { name: "Lê Hoàng Long" },
  { name: "Phạm Ngọc Diệp" },
  { name: "Võ Minh Quân", status: "locked", note: "Khóa theo yêu cầu của khách (muốn đóng tài khoản)." },
  { name: "Đoàn Thu Trang" },
  { name: "Hà Duy Khánh" },
  { name: "Lục Gia Hân" },
  { name: "Mạc Tiến Đạt" },
  { name: "Nghiêm Phương Thảo", status: "unverified", method: "email" },
  { name: "Ông Thế Vinh" },
  { name: "Sơn Kim Ngân" },
  { name: "Thái Hữu Lộc" },
  { name: "Ung Bảo Trân" },
  { name: "Viên Đức Anh" },
];

/** Số giả ngẫu nhiên cố định theo seed (mulberry32). */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** "Nguyễn Minh Anh" -> "minhanh.nguyen" */
function emailLocal(name: string): string {
  const words = normalize(name).split(/\s+/);
  return `${words.slice(1).join("")}.${words[0]}`;
}

function pickMethod(roll: number): SignUpMethod {
  if (roll < 0.45) return "email";
  if (roll < 0.7) return "google";
  if (roll < 0.9) return "phone";
  return "facebook";
}

function buildUser(seed: Seed, index: number): UserRecord {
  const next = random(index + 1);
  const role = seed.role ?? "customer";
  const status = seed.status ?? "active";
  const isCustomer = role === "customer";
  const method = seed.method ?? (isCustomer ? pickMethod(next()) : "email");

  // Nhân viên có tài khoản từ đầu năm; khách đăng ký rải rác từ tháng 3.
  const from = isCustomer ? CUSTOMERS_FROM : Date.UTC(2026, 0, 5);
  const randomJoin = from + Math.floor(next() * ((isCustomer ? SAMPLE_END - DAY : Date.UTC(2026, 1, 20)) - from));
  const createdAt = seed.joined ? Date.parse(`${seed.joined}T09:00:00+07:00`) : randomJoin;

  const hasEmail = method !== "phone" || next() < 0.5;
  const hasPhone = method === "phone" || method === "email" || next() < 0.6;
  const phone = `0900${String(Math.floor(next() * 1_000_000)).padStart(6, "0")}`;

  const verified = status !== "unverified";
  const lastSignInAt = verified ? createdAt + Math.floor(next() * (SAMPLE_END - createdAt)) : null;

  return {
    id: `u-${String(index + 1).padStart(3, "0")}`,
    fullName: seed.name,
    email: hasEmail ? `${emailLocal(seed.name)}@example.com` : null,
    phone: hasPhone ? phone : null,
    role,
    status,
    signUpMethod: method,
    marketingOptIn: isCustomer && next() < 0.55,
    createdAt: new Date(createdAt),
    lastSignInAt: lastSignInAt === null ? null : new Date(lastSignInAt),
    note: seed.note ?? null,
  };
}

export const SAMPLE_USERS: UserRecord[] = SEEDS.map(buildUser);
