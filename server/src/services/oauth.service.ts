import { createHash } from "node:crypto";

import { OAUTH_PROVIDERS, type OAuthProvider } from "@shared/models/session.model";

import { config } from "../config";
import { newToken } from "../lib/tokens";
import { sessionRepository } from "../repositories/session.repository";
import { userRepository, type OAuthProfile } from "../repositories/user.repository";

// Đăng nhập bằng Google / Facebook (OAuth 2.0, authorization code + PKCE).
//   1. /auth/google: tạo `state` và `verifier` ngẫu nhiên, cất trong cookie, chuyển sang trang đăng nhập của Google.
//   2. /auth/google/callback?code&state: so `state` với cookie (chặn link giả mạo), đổi `code` lấy thông tin người dùng.
// Khai báo ở Google / Facebook: redirect URI = <SITE_URL>/auth/<provider>/callback.

const GRAPH_VERSION = "v23.0";
const TIMEOUT_MS = 10_000;

const ENDPOINTS = {
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    profile: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
  },
  facebook: {
    authorize: `https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`,
    token: `https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token`,
    profile: `https://graph.facebook.com/${GRAPH_VERSION}/me?fields=id,name,email`,
    scope: "email,public_profile",
  },
} as const;

const redirectUri = (provider: OAuthProvider) => `${config.siteUrl}/auth/${provider}/callback`;

async function requestJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${new URL(url).host} trả về HTTP ${response.status}`);
  return (await response.json()) as Record<string, unknown>;
}

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

function toProfile(provider: OAuthProvider, data: Record<string, unknown>): OAuthProfile {
  const providerUserId = text(provider === "google" ? data.sub : data.id);
  if (!providerUserId) throw new Error(`${provider} không trả về mã người dùng.`);
  // Facebook chỉ trả về email đã được người dùng xác nhận; Google ghi rõ trong email_verified.
  const verified = provider === "facebook" || data.email_verified === true || data.email_verified === "true";
  return { provider, providerUserId, email: verified ? (text(data.email)?.toLowerCase() ?? null) : null, fullName: text(data.name) };
}

export const oauthService = {
  /** Các cách đăng nhập đã cấu hình đủ mã và khóa trong server/.env. */
  providers: (): OAuthProvider[] => OAUTH_PROVIDERS.filter((provider) => config.oauth[provider] !== null),

  /** Trang đăng nhập cần chuyển tới, kèm hai mã phải cất trong cookie. null nếu chưa cấu hình. */
  start(provider: OAuthProvider): { url: string; state: string; verifier: string } | null {
    const client = config.oauth[provider];
    if (!client) return null;
    const state = newToken();
    const verifier = newToken();
    const { authorize, scope } = ENDPOINTS[provider];
    const params = new URLSearchParams({
      client_id: client.clientId,
      redirect_uri: redirectUri(provider),
      response_type: "code",
      scope,
      state,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
    });
    return { url: `${authorize}?${params}`, state, verifier };
  },

  /** Đổi `code` lấy phiên đăng nhập. null nếu tài khoản đang bị khóa. */
  async finish(provider: OAuthProvider, code: string, verifier: string): Promise<string | null> {
    const client = config.oauth[provider];
    if (!client) return null;
    const { token, profile } = ENDPOINTS[provider];
    const { access_token: accessToken } = await requestJson(token, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: client.clientId,
        client_secret: client.clientSecret,
        redirect_uri: redirectUri(provider),
        code,
        code_verifier: verifier,
      }),
    });
    if (!text(accessToken)) throw new Error(`${provider} không trả về access token.`);
    const data = await requestJson(profile, { headers: { Authorization: `Bearer ${String(accessToken)}` } });
    const userId = await userRepository.findOrCreateByOAuth(toProfile(provider, data));
    return userId && sessionRepository.create(userId);
  },
};
