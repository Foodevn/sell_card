import "server-only";

import { isAuthApiError } from "@supabase/supabase-js";

import { ROUTES } from "@/constants/routes";
import { SIGN_UP_METHODS, type SignUpMethod, type UserRole, type UserStatus } from "@/constants/users";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ViewRow } from "@/lib/supabase/database.types";
import { normalize } from "@/lib/text";
import type { User } from "@/models/user.model";

// Repository người dùng: tầng DUY NHẤT đọc / ghi dữ liệu người dùng.
// Đọc view `user_overview` (profiles + auth.users + thống kê đơn, xem sql/tcg_shop_schema.sql phần 8) và gọi
// Supabase Auth Admin (khóa, gửi email đặt lại mật khẩu) bằng khóa secret (createAdminClient): bỏ qua RLS.
// Người gọi (service / Route Handler) PHẢI kiểm tra quyền trước (lib/auth/session.ts: requireStaff, assertStaff,
// assertAdmin).

type UserOverviewRow = ViewRow<"user_overview">;

// Chọn cột cụ thể (không lấy `address`: trang quản trị chưa dùng).
const USER_COLUMNS =
  "id, full_name, email, phone, role, status, sign_up_method, marketing_opt_in, note, order_count, total_spent, created_at, last_sign_in_at";

/** Khóa tài khoản = ban trong Supabase Auth gần như vĩnh viễn (100 năm); view tự ra status "locked". */
const LOCK_BAN_DURATION = "876000h";

/** Số dòng mỗi lần đọc; PostgREST của Supabase mặc định trả tối đa 1000 dòng một request. */
const READ_BATCH = 1000;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** id không phải UUID thì chắc chắn không có (và Postgres sẽ báo lỗi cú pháp nếu gửi đi). */
const isUuid = (id: string) => UUID_PATTERN.test(id);

function isSignUpMethod(value: string): value is SignUpMethod {
  return (SIGN_UP_METHODS as readonly string[]).includes(value);
}

/** Lỗi bất ngờ từ database / Supabase Auth: ném ra để trang hiện lỗi, Route Handler trả 500. */
function dbError(what: string, error: { message: string }): Error {
  return new Error(`${what}: ${error.message}`);
}

/** Tên hiển thị khi chưa có họ tên (vd. đăng ký bằng số điện thoại): phần trước @ của email, rồi tới số điện thoại. */
function displayName(row: Pick<UserOverviewRow, "full_name" | "email" | "phone">): string {
  return row.full_name?.trim() || row.email?.split("@")[0] || row.phone || "Chưa đặt tên";
}

function toUser(row: Omit<UserOverviewRow, "address">): User {
  return {
    id: row.id,
    fullName: displayName(row),
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    signUpMethod: isSignUpMethod(row.sign_up_method) ? row.sign_up_method : "email",
    marketingOptIn: row.marketing_opt_in,
    // COUNT / SUM trong view là bigint / numeric: ép về number cho chắc.
    orderCount: Number(row.order_count),
    totalSpentVnd: Number(row.total_spent),
    createdAt: new Date(row.created_at),
    lastSignInAt: row.last_sign_in_at ? new Date(row.last_sign_in_at) : null,
    note: row.note,
  };
}

/** Lọc vai trò / trạng thái bằng SQL; đọc theo từng đợt cho tới hết (không bị cắt ở giới hạn dòng của PostgREST). */
async function selectUsers(filter: { role?: UserRole; status?: UserStatus }): Promise<User[]> {
  const supabase = createAdminClient();
  const users: User[] = [];

  for (;;) {
    let query = supabase
      .from("user_overview")
      .select(USER_COLUMNS, { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id")
      .range(users.length, users.length + READ_BATCH - 1);
    if (filter.role) query = query.eq("role", filter.role);
    if (filter.status) query = query.eq("status", filter.status);

    const { data, count, error } = await query;
    if (error) throw dbError("Không đọc được danh sách người dùng", error);

    users.push(...data.map(toUser));
    if (data.length === 0 || users.length >= (count ?? 0)) return users;
  }
}

export interface FindUsersFilter {
  q?: string;
  role?: UserRole;
  status?: UserStatus;
}

/** Tìm theo tên (bỏ dấu), email hoặc số điện thoại (bỏ khoảng trắng, dấu chấm). */
function matchesKeyword(user: User, keyword: string): boolean {
  const digits = keyword.replace(/[\s.-]/g, "");
  if (/^\+?\d{3,}$/.test(digits) && user.phone?.includes(digits.replace(/^\+84/, "0"))) return true;
  const haystack = normalize([user.fullName, user.email ?? ""].join(" "));
  return normalize(keyword)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

/** Link trong email đặt lại mật khẩu: qua /auth/callback (lấy phiên) rồi tới trang đặt mật khẩu mới. */
function passwordResetRedirectUrl(): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (!siteUrl) {
    throw new Error("Chưa cấu hình NEXT_PUBLIC_SITE_URL (sell_card_web/.env.local): cần để tạo link trong email.");
  }
  return `${siteUrl}${ROUTES.authCallback}?next=${encodeURIComponent(ROUTES.resetPassword)}`;
}

export type PasswordResetEmailResult = "sent" | "rate_limited";

export const userRepository = {
  async findMany(filter: FindUsersFilter): Promise<User[]> {
    const { q, role, status } = filter;
    const users = await selectUsers({ role, status });
    // Tìm theo từ khóa làm ở đây (bỏ dấu tiếng Việt giống nhau ở mọi nơi, không cần extension unaccent).
    return q ? users.filter((user) => matchesKeyword(user, q)) : users;
  },

  async findAll(): Promise<User[]> {
    return selectUsers({});
  },

  async findById(id: string): Promise<User | null> {
    if (!isUuid(id)) return null;
    const { data, error } = await createAdminClient()
      .from("user_overview")
      .select(USER_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (error) throw dbError("Không đọc được người dùng", error);
    return data ? toUser(data) : null;
  },

  /** Số tài khoản có vai trò `role`, không tính `excludeId` (vd. trước khi hạ quyền một quản trị). */
  async countByRole(role: UserRole, options: { excludeId?: string } = {}): Promise<number> {
    let query = createAdminClient().from("profiles").select("id", { count: "exact", head: true }).eq("role", role);
    if (options.excludeId) query = query.neq("id", options.excludeId);
    const { count, error } = await query;
    if (error) throw dbError("Không đếm được người dùng theo vai trò", error);
    return count ?? 0;
  },

  /** Đổi vai trò. false nếu không có người dùng này. */
  async updateRole(id: string, role: UserRole): Promise<boolean> {
    if (!isUuid(id)) return false;
    const { data, error } = await createAdminClient().from("profiles").update({ role }).eq("id", id).select("id");
    if (error) throw dbError("Không đổi được vai trò", error);
    return data.length > 0;
  },

  /**
   * Khóa / mở khóa bằng ban của Supabase Auth: tài khoản bị khóa không đăng nhập, không làm mới phiên được nữa.
   * Access token đang có vẫn hợp lệ tới khi hết hạn (mặc định 1 giờ) nên lib/auth/session.ts và is_staff()
   * (sql/tcg_shop_schema.sql phần 5) tự kiểm tra trạng thái khóa. false nếu không có người dùng này.
   */
  async setLocked(id: string, locked: boolean): Promise<boolean> {
    if (!isUuid(id)) return false;
    const { error } = await createAdminClient().auth.admin.updateUserById(id, {
      ban_duration: locked ? LOCK_BAN_DURATION : "none",
    });
    if (!error) return true;
    if (isAuthApiError(error) && (error.status === 404 || error.code === "user_not_found")) return false;
    throw dbError(locked ? "Không khóa được tài khoản" : "Không mở khóa được tài khoản", error);
  },

  /** Gửi email đặt lại mật khẩu (Supabase Auth gửi). "rate_limited" nếu vừa gửi cho email này hoặc hết hạn mức gửi. */
  async sendPasswordResetEmail(email: string): Promise<PasswordResetEmailResult> {
    const { error } = await createAdminClient().auth.resetPasswordForEmail(email, {
      redirectTo: passwordResetRedirectUrl(),
    });
    if (!error) return "sent";
    if (
      error.status === 429 ||
      (isAuthApiError(error) && (error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit"))
    ) {
      return "rate_limited";
    }
    throw dbError("Không gửi được email đặt lại mật khẩu", error);
  },
};
