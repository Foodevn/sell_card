import type { NextFunction, Request, Response } from "express";

import { ROUTES } from "@shared/constants/routes";
import { loginNoticePath } from "@shared/lib/auth-notices";
import { safeNextPath } from "@shared/lib/safe-next";
import { parseEmail, parseLogin, parseResetPassword, parseResetToken, parseSignUp } from "@shared/models/dto/auth.dto";
import { isOAuthProvider, type SessionDto } from "@shared/models/session.model";

import { clientKey } from "../lib/client-key";
import { clearSessionCookie, readSessionCookie, takeOAuthCookie, writeOAuthCookie, writeSessionCookie } from "../lib/cookies";
import { handle, localeOf, queryOf, sendError } from "../lib/respond";
import { currentUser } from "../middleware/session";
import { authService } from "../services/auth.service";
import { oauthService } from "../services/oauth.service";

/** Chuyển sang trang trong web. 303: trình duyệt luôn mở bằng GET. */
const redirect = (response: Response, path: string) => response.redirect(303, path);

export const authController = {
  session: handle("phiên đăng nhập", (request, response) => {
    const session: SessionDto = { user: currentUser(request), providers: oauthService.providers() };
    response.json({ data: session });
  }),

  signUp: handle("đăng ký", async (request, response) => {
    const input = parseSignUp(request.body);
    if (!input.ok) return sendError(request, response, 400, input.error);
    const result = await authService.signUp(input.data, clientKey(request), localeOf(request));
    if (!result.ok) return sendError(request, response, result.status, result.error);
    response.status(201).json({ data: null });
  }),

  signIn: handle("đăng nhập", async (request, response) => {
    const input = parseLogin(request.body);
    if (!input.ok) return sendError(request, response, 400, input.error);
    const result = await authService.signIn(input.data, clientKey(request), localeOf(request));
    if (!result.ok) return sendError(request, response, result.status, result.error);
    writeSessionCookie(response, result.data);
    response.json({ data: null });
  }),

  signOut: handle("đăng xuất", async (request, response) => {
    clearSessionCookie(response);
    const token = readSessionCookie(request);
    if (token) await authService.signOut(token);
    response.json({ data: null });
  }),

  forgotPassword: handle("quên mật khẩu", async (request, response) => {
    const email = parseEmail(request.body);
    if (!email.ok) return sendError(request, response, 400, email.error);
    const result = await authService.requestPasswordReset(email.data, clientKey(request), localeOf(request));
    if (!result.ok) return sendError(request, response, result.status, result.error);
    response.json({ data: null });
  }),

  checkResetToken: handle("kiểm tra link đặt lại mật khẩu", async (request, response) => {
    const token = parseResetToken(request.body);
    if (!token.ok) return sendError(request, response, 400, token.error);
    const result = await authService.checkResetToken(token.data);
    if (!result.ok) return sendError(request, response, result.status, result.error);
    response.json({ data: result.data });
  }),

  resetPassword: handle("đặt lại mật khẩu", async (request, response) => {
    const input = parseResetPassword(request.body);
    if (!input.ok) return sendError(request, response, 400, input.error);
    const result = await authService.resetPassword(input.data.token, input.data.password);
    if (!result.ok) return sendError(request, response, result.status, result.error);
    writeSessionCookie(response, result.data);
    response.json({ data: null });
  }),

  // ---- Mở bằng trình duyệt (link trong email, Google / Facebook): trả về bằng chuyển trang

  /** GET /auth/confirm?token=...&next=... : không tự đăng nhập, để link của người khác không đưa ai vào tài khoản lạ. */
  confirmEmail: async (request: Request, response: Response) => {
    const params = queryOf(request);
    const next = safeNextPath(params.get("next"));
    try {
      const confirmed = await authService.confirmEmail(params.get("token") ?? "");
      redirect(response, loginNoticePath(confirmed ? "verified" : "link", next));
    } catch (error) {
      console.error("[auth] xác minh email:", error);
      redirect(response, loginNoticePath("link", next));
    }
  },

  /** GET /auth/:provider?next=... */
  startOAuth: (request: Request, response: Response, nextHandler: NextFunction) => {
    const { provider } = request.params;
    if (!isOAuthProvider(provider)) return nextHandler();
    const next = safeNextPath(queryOf(request).get("next"));
    const attempt = oauthService.start(provider);
    if (!attempt) return redirect(response, loginNoticePath("oauth", next));
    writeOAuthCookie(response, { provider, state: attempt.state, verifier: attempt.verifier, next });
    redirect(response, attempt.url);
  },

  /** GET /auth/:provider/callback?code=...&state=... */
  finishOAuth: async (request: Request, response: Response, nextHandler: NextFunction) => {
    const { provider } = request.params;
    if (!isOAuthProvider(provider)) return nextHandler();
    const params = queryOf(request);
    const attempt = takeOAuthCookie(request, response);
    const next = safeNextPath(attempt.next);
    const code = params.get("code");
    try {
      const valid = attempt.provider === provider && attempt.state && attempt.verifier && attempt.state === params.get("state");
      const session = valid && code ? await oauthService.finish(provider, code, attempt.verifier!) : null;
      if (session) {
        writeSessionCookie(response, session);
        return redirect(response, next === ROUTES.login ? ROUTES.home : next);
      }
    } catch (error) {
      console.error(`[auth] đăng nhập bằng ${provider}:`, error);
    }
    redirect(response, loginNoticePath("oauth", next));
  },
};
