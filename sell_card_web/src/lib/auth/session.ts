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

/** Người đang đăng nhập kèm profile (tên, số điện thoại, vai trò). Đọc bằng quyền của chính người đó (RLS). */
export async function getCurrentProfile(): Promise<SessionProfile | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const supabase = await createClient();
  // Chọn cột cụ thể: khóa publishable không có quyền đọc cột `note`.
  const { data } = await supabase.from("profiles").select("full_name, phone, role").eq("id", user.id).maybeSingle();
  if (!data) return null;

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
