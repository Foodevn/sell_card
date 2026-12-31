import { NextResponse } from "next/server";

import { checkSignIn } from "@/lib/auth/session";
import { AUTH_SCOPES } from "@/lib/supabase/config";

import { endSession } from "../_lib/end-session";

// POST /auth/check  body { scope: "shop" | "admin" } -> { result: SignInCheck }
// Trình duyệt gọi ngay sau khi đăng nhập (hooks/use-auth.ts) để biết tài khoản có đúng khu vực không.
// Sai khu vực thì xóa luôn phiên vừa tạo. Đây chỉ để báo cho người dùng: quyền thật do lib/auth/session.ts kiểm tra
// ở mọi trang và API, nên bỏ qua bước này cũng không vào được khu vực kia.
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const scope = AUTH_SCOPES.find((item) => item === (body as { scope?: unknown } | null)?.scope);
  if (!scope) return NextResponse.json({ error: "Thiếu khu vực đăng nhập." }, { status: 400 });

  const result = await checkSignIn(scope);
  if (result === "wrong-area") await endSession(scope);
  return NextResponse.json({ result }, { headers: { "Cache-Control": "private, no-store" } });
}
