import { data, redirect } from "react-router";

import { ROUTES } from "@shared/constants/routes";

// Gọi API. Mọi API trả { data } khi được, { error: "câu cho người dùng" } khi lỗi.

export interface ApiFailure {
  ok: false;
  /** Mã HTTP; 0: không kết nối được máy chủ. */
  status: number;
  /** Câu lỗi server trả về; null nếu không có (mất mạng, proxy lỗi...). */
  error: string | null;
  /** Dữ liệu gửi kèm câu lỗi. */
  body: unknown;
}

export type ApiResult<Body> = { ok: true; body: Body } | ApiFailure;

/** @param body Object thì gửi dạng JSON, FormData thì gửi dạng multipart (tải file). */
export async function callApi<Body = unknown>(
  url: string,
  { method = "GET", body, signal }: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<ApiResult<Body>> {
  const isJson = body !== undefined && !(body instanceof FormData);
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      signal,
      body: isJson ? JSON.stringify(body) : (body as FormData | undefined),
      headers: isJson ? { "Content-Type": "application/json" } : undefined,
    });
  } catch (error) {
    // Trang đã chuyển đi chỗ khác nên router hủy request: không phải lỗi mạng.
    if (signal?.aborted) throw error;
    return { ok: false, status: 0, error: null, body: null };
  }
  const result: unknown = await response.json().catch(() => null);
  if (response.ok) return { ok: true, body: result as Body };
  const message = (result as { error?: unknown } | null)?.error;
  return { ok: false, status: response.status, error: typeof message === "string" ? message : null, body: result };
}

/**
 * Lỗi khi tải dữ liệu cho một trang (loader):
 * chưa đăng nhập -> trang đăng nhập rồi quay lại; không có quyền hoặc không tồn tại -> trang 404
 * (không cho người ngoài biết ở đây có trang gì); còn lại -> trang báo lỗi có nút thử lại.
 */
export function throwLoadError(request: Request, failure: ApiFailure): never {
  if (failure.status === 401) {
    const { pathname, search } = new URL(request.url);
    throw redirect(ROUTES.loginNext(pathname + search));
  }
  if (failure.status === 403 || failure.status === 404) throw data(null, { status: 404 });
  throw data(failure.error, { status: failure.status || 503 });
}

/** Tải { data } cho một trang; lỗi thì xem throwLoadError. */
export async function load<Data>(request: Request, url: string): Promise<Data> {
  const result = await callApi<{ data: Data }>(url, { signal: request.signal });
  return result.ok ? result.body.data : throwLoadError(request, result);
}

/** Trang danh sách quản trị: bộ lọc trên URL sai thì vẫn có thống kê để hiện các tab, kèm lý do. */
export type ListData<Page, Stats> = { stats: Stats; page: Page; error: null } | { stats: Stats; page: null; error: string };

export async function loadList<Page, Stats>(request: Request, url: string): Promise<ListData<Page, Stats>> {
  const result = await callApi<{ data: Page; stats: Stats }>(url + new URL(request.url).search, { signal: request.signal });
  if (result.ok) return { stats: result.body.stats, page: result.body.data, error: null };
  const stats = (result.body as { stats?: Stats } | null)?.stats;
  if (result.status === 400 && stats) return { stats, page: null, error: result.error ?? "" };
  return throwLoadError(request, result);
}
