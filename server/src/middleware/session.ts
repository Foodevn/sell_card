import type { NextFunction, Request, RequestHandler, Response } from "express";

import { isStaffRole, type SessionUser } from "@shared/models/session.model";

import { clearSessionCookie, readSessionCookie, writeSessionCookie } from "../lib/cookies";
import { handle, sendError } from "../lib/respond";
import { sessionRepository } from "../repositories/session.repository";

// Ai đang gọi API. Phiên đọc lại từ database ở mỗi request nên khóa tài khoản, đổi vai trò, đăng xuất có hiệu lực ngay.

const users = new WeakMap<Request, SessionUser>();

/** Người đang đăng nhập; null nếu chưa. Dùng sau middleware loadSession. */
export const currentUser = (request: Request): SessionUser | null => users.get(request) ?? null;

export const loadSession: RequestHandler = (request, response, next) => {
  const token = readSessionCookie(request);
  if (!token) return next();
  return handle("đọc phiên đăng nhập", async () => {
    const session = await sessionRepository.find(token);
    if (session) {
      users.set(request, session.user);
      if (session.renewed) writeSessionCookie(response, token);
    } else {
      clearSessionCookie(response);
    }
    next();
  })(request, response, next);
};

const requireUser =
  (allowed: (user: SessionUser) => boolean): RequestHandler =>
  (request: Request, response: Response, next: NextFunction) => {
    const user = currentUser(request);
    if (!user) return sendError(request, response, 401, (t) => t.access.signInRequired);
    if (!allowed(user)) return sendError(request, response, 403, (t) => t.access.forbidden);
    next();
  };

export const requireSignIn = requireUser(() => true);
/** Nhân viên hoặc quản trị. */
export const requireStaff = requireUser((user) => isStaffRole(user.role));
export const requireAdmin = requireUser((user) => user.role === "admin");
