// Phiên đăng nhập phía server: ai đang đăng nhập, vai trò gì, và chặn trang / API quản trị.
//
// Đọc cookie (qua lib/supabase/server.ts) nên là dữ liệu theo request: với Cache Components,
// phần giao diện gọi các hàm này phải nằm trong <Suspense>.
// Luôn kiểm tra quyền ở server (trang, Route Handler); ẩn nút ở giao diện không thay được việc này.

import "server-only";

import { notFound, redirect } from "next/navigation";
import { NextResponse } from "next/server";

import { ROUTES } from "@/constants/routes";
import type { UserRole } from "@/constants/users";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
}

export interface SessionProfile extends SessionUser {
  fullName: string | null;
  phone: string | null;
  role: UserRole;
}

export function isStaffRole(role: UserRole): boolean {
  return role === "staff" || role === "admin";
}

/** Người đang đăng nhập, null nếu chưa đăng nhập. getClaims kiểm tra chữ ký JWT, không tin cookie mù quáng. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" && claims.email ? claims.email : null };
}

/**
 * Người đang đăng nhập kèm profile (tên, số điện thoại, vai trò); null nếu chưa đăng nhập HOẶC tài khoản đã bị khóa.
 * Khóa trong Supabase Auth không hủy access token đang có (còn dùng được tới 1 giờ), nên phải xem trạng thái ở đây
 * thì người bị khóa mới mất quyền ngay. Trạng thái chỉ khóa secret đọc được (view user_overview); id lấy từ JWT đã
 * kiểm tra chữ ký nên mỗi người chỉ đọc được dòng của mình.
 */
export async function getCurrentProfile(): Promise<SessionProfile | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const { data, error } = await createAdminClient()
    .from("user_overview")
    .select("full_name, phone, role, status")
    .eq("id", user.id)
    .maybeSingle();
  // Không đọc được thì coi như chưa đăng nhập: thà mất quyền tạm thời còn hơn cho người bị khóa đi qua.
  if (error) console.error("[auth] không đọc được profile:", error.message);
  if (!data || data.status === "locked") return null;

  return { ...user, fullName: data.full_name, phone: data.phone, role: data.role };
}

/**
 * Cho trang quản trị (Server Component / layout): chưa đăng nhập thì chuyển tới trang đăng nhập
 * (đăng nhập xong quay lại `nextPath`), không phải nhân viên thì trả 404 để không lộ trang quản trị.
 */
export async function requireStaff(nextPath: string = ROUTES.admin): Promise<SessionProfile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect(ROUTES.loginNext(nextPath));
  if (!isStaffRole(profile.role)) notFound();
  return profile;
}

export type GuardResult = { ok: true; profile: SessionProfile } | { ok: false; response: NextResponse };

async function guard(allowed: (role: UserRole) => boolean): Promise<GuardResult> {
  const profile = await getCurrentProfile();
  if (!profile) {
    return { ok: false, response: NextResponse.json({ error: "Bạn cần đăng nhập để làm việc này." }, { status: 401 }) };
  }
  if (!allowed(profile.role)) {
    return { ok: false, response: NextResponse.json({ error: "Tài khoản của bạn không có quyền làm việc này." }, { status: 403 }) };
  }
  return { ok: true, profile };
}

/**
 * Cho Route Handler quản trị: nhân viên hoặc quản trị.
 *   const auth = await assertStaff();
 *   if (!auth.ok) return auth.response;
 */
export function assertStaff(): Promise<GuardResult> {
  return guard(isStaffRole);
}

/** Cho Route Handler chỉ quản trị được làm (vd. đổi vai trò người dùng). */
export function assertAdmin(): Promise<GuardResult> {
  return guard((role) => role === "admin");
}
