import type { Request, Response } from "express";

import { parseListUsersQuery, parseUpdateUserInput } from "@shared/models/dto/user.dto";

import { handle, localeOf, queryOf, sendError } from "../lib/respond";
import { currentUser } from "../middleware/session";
import { orderService } from "../services/order.service";
import { userService, type UserActionErrorCode, type UserActionResult } from "../services/user.service";

// Controller người dùng cho trang quản trị; mọi route đã qua requireStaff (routes/admin.routes.ts).
// Luật riêng (chỉ quản trị đổi vai trò, không tự khóa mình...) nằm trong userService.

const HTTP_STATUS: Record<UserActionErrorCode, number> = {
  bad_request: 400,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
};

function send<T>(request: Request, response: Response, result: UserActionResult<T>) {
  if (result.ok) response.json({ data: result.data });
  else sendError(request, response, HTTP_STATUS[result.code], result.error);
}

export const userController = {
  /** Bộ lọc trên URL sai: 400 nhưng vẫn kèm thống kê để trang hiện được các ô lọc nhanh. */
  list: handle("danh sách người dùng", async (request, response) => {
    const query = parseListUsersQuery(queryOf(request));
    const stats = await userService.getStats();
    if (!query.ok) return sendError(request, response, 400, query.error, { stats });
    response.json({ data: await userService.listUsers(query.data), stats });
  }),

  detail: handle("chi tiết người dùng", async (request, response) => {
    const user = await userService.getUser(String(request.params.id));
    if (!user) return sendError(request, response, 404, (t) => t.user.notFound);
    response.json({ data: { user, orders: await orderService.listOrdersByUser(user.id) } });
  }),

  /** Body { role } (đổi vai trò) hoặc { locked } (khóa / mở khóa). */
  update: handle(
    "sửa người dùng",
    async (request, response) => {
      const input = parseUpdateUserInput(request.body);
      if (!input.ok) return sendError(request, response, 400, input.error);
      const actor = currentUser(request)!;
      const id = String(request.params.id);
      send(
        request,
        response,
        input.data.action === "role"
          ? await userService.changeRole(actor, id, input.data.role)
          : await userService.setLocked(actor, id, input.data.locked),
      );
    },
    (t) => t.saveFailed,
  ),

  sendPasswordReset: handle(
    "gửi email đặt lại mật khẩu",
    async (request, response) => {
      send(request, response, await userService.sendPasswordReset(currentUser(request)!, String(request.params.id), localeOf(request)));
    },
    (t) => t.user.resetFailed,
  ),
};
