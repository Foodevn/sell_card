import { useMemo } from "react";

import { API_ROUTES } from "@shared/constants/routes";
import type { UserRole } from "@shared/constants/users";
import type { AdminMessages } from "@shared/i18n/types";
import { useAdminMessages } from "@/i18n/messages";

import { sendAdmin, type AdminResult } from "./admin-api";

export type AdminActionResult = AdminResult;

/** Thao tác trên một người dùng: đổi vai trò (quản trị), khóa / mở khóa, gửi email đặt lại mật khẩu (nhân viên). */
const createActions = (text: AdminMessages["admin"]) => ({
  updateRole: (userId: string, role: UserRole) => sendAdmin(text, text.user.roleFailed, API_ROUTES.adminUser(userId), "PATCH", { role }),
  setLocked: (userId: string, locked: boolean) =>
    sendAdmin(text, locked ? text.user.lockFailed : text.user.unlockFailed, API_ROUTES.adminUser(userId), "PATCH", { locked }),
  sendPasswordReset: (userId: string) => sendAdmin(text, text.user.resetFailed, API_ROUTES.adminUserPasswordReset(userId), "POST"),
});

export function useAdminUserActions() {
  const { admin } = useAdminMessages();
  return useMemo(() => createActions(admin), [admin]);
}
