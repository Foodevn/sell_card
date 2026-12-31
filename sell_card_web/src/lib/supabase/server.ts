// Supabase client cho code chạy trên server: repositories (gọi từ Server Component, Route Handler,
// Server Function). Mỗi request tạo một client mới, không dùng chung giữa các request.
//
// Gọi cookies() là đọc dữ liệu theo request: với Cache Components, phần trang dùng client này
// phải nằm trong <Suspense>, nếu không trang sẽ không prerender được.

import "server-only";

import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

import { getSupabaseConfig, getSupabaseServerUrl, sessionCookieOptions, type AuthScope } from "./config";
import type { Database } from "./database.types";

/** scope: đọc phiên của khu vực nào (cookie riêng, xem config.ts). */
export async function createClient(scope: AuthScope = "shop") {
  const { publishableKey } = getSupabaseConfig();
  const cookieStore = await cookies();
  // supabase-js đọc Date.now() (kiểm tra token hết hạn) ngay khi tạo client. Với partialPrefetching, cookies() có thể
  // trả về trong lúc prerender, nên phải chờ request thật; thiếu dòng này thì mọi trang cần đăng nhập lỗi trên production.
  await io();

  return createServerClient<Database>(getSupabaseServerUrl(), publishableKey, {
    cookieOptions: sessionCookieOptions(scope),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component không được ghi cookie (chỉ Server Function và Route Handler được).
          // Bỏ qua an toàn vì proxy (src/proxy.ts) đã làm mới phiên trước khi trang render.
        }
      },
    },
  });
}
