import { useRouteLoaderData, type LoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from "react-router";

import { API_ROUTES } from "@shared/constants/routes";
import type { SessionDto } from "@shared/models/session.model";
import { callApi } from "@/lib/api";

// Ai đang đăng nhập: đọc một lần khi mở web, đọc lại khi trang làm mới dữ liệu (useRefresh), vd. sau khi đăng nhập.

export const ROOT_ROUTE_ID = "root";

const SIGNED_OUT: SessionDto = { user: null, providers: [] };

/** Không đọc được phiên thì coi như chưa đăng nhập: khách vẫn xem hàng được. */
export async function sessionLoader({ request }: LoaderFunctionArgs): Promise<SessionDto> {
  const result = await callApi<{ data: SessionDto }>(API_ROUTES.session, { signal: request.signal });
  return result.ok ? result.body.data : SIGNED_OUT;
}

/** Chuyển trang, đổi bộ lọc thì giữ phiên đã đọc. */
export const revalidateSession = ({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs) => currentUrl.href === nextUrl.href;

export function useSession(): SessionDto {
  return useRouteLoaderData<SessionDto>(ROOT_ROUTE_ID) ?? SIGNED_OUT;
}
