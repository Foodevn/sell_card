import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import bcrypt from "bcryptjs";
import { afterAll, beforeAll, expect } from "vitest";

import type { UserRole } from "@shared/constants/users";

import { createApp } from "../src/app";
import { execute, pool, select, selectOne } from "../src/db/pool";

export const PASSWORD = "mat-khau-dung-1";
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4);

let server: Server;
let baseUrl = "";

/** Gọi trong mỗi file test: bật app ở một cổng trống. */
export function useServer() {
  beforeAll(async () => {
    server = createApp().listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  });
}

/** Một trình duyệt giả: nhớ cookie giữa các lần gọi. */
export class Browser {
  private cookies = new Map<string, string>();

  constructor(private headers: Record<string, string> = {}) {}

  setCookie(name: string, value: string) {
    this.cookies.set(name, value);
  }

  hasCookie(name: string) {
    return this.cookies.has(name);
  }

  async request(path: string, { method = "GET", body, headers }: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) {
    const isForm = body instanceof FormData;
    const response = await fetch(baseUrl + path, {
      method,
      redirect: "manual",
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      headers: {
        ...(body !== undefined && !isForm && { "Content-Type": "application/json" }),
        Cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; "),
        ...this.headers,
        ...headers,
      },
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [pair, ...attributes] = cookie.split("; ");
      const index = pair.indexOf("=");
      const expired = attributes.some((item) => item.startsWith("Expires=Thu, 01 Jan 1970"));
      if (expired) this.cookies.delete(pair.slice(0, index));
      else this.cookies.set(pair.slice(0, index), pair.slice(index + 1));
    }
    return response;
  }

  /** Gọi API JSON, trả về mã HTTP và nội dung. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test đọc thẳng các trường cần kiểm tra
  async api(method: string, path: string, body?: unknown): Promise<{ status: number; body: any }> {
    const response = await this.request(path, { method, body });
    return { status: response.status, body: await response.json() };
  }
}

export async function createUser(role: UserRole = "customer", overrides: { email?: string; verified?: boolean } = {}) {
  const id = randomUUID();
  const email = overrides.email ?? `${id.slice(0, 8)}@example.com`;
  await execute("INSERT INTO users (id, email, email_verified_at, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?, ?)", [
    id,
    email,
    overrides.verified === false ? null : new Date(),
    PASSWORD_HASH,
    "Người Thử",
    role,
  ]);
  return { id, email };
}

export async function signIn(role: UserRole = "customer") {
  const user = await createUser(role);
  const browser = new Browser();
  const result = await browser.api("POST", "/api/auth/login", { email: user.email, password: PASSWORD });
  expect(result.status).toBe(200);
  return { ...user, browser };
}

let phoneNumber = 0;
/** Mỗi đơn một số khác nhau, để không chạm giới hạn 3 đơn chờ / số điện thoại. */
export const nextPhone = () => `090${String(1_000_000 + phoneNumber++)}`;

export const orderBody = (listingId: string, quantity: number, overrides: Record<string, unknown> = {}) => ({
  recipient: { fullName: "Nguyễn Văn Thử", phone: nextPhone(), province: "Hà Nội", address: "1 Tràng Tiền" },
  note: null,
  lines: [{ listingId, quantity, priceVnd: null }],
  shippingMethod: "ghn",
  insured: false,
  paymentMethod: "cod",
  ...overrides,
});

export async function stockOf(listingId: string): Promise<{ stock: number; reserved: number }> {
  return (await selectOne<{ stock: number; reserved: number }>("SELECT stock, reserved FROM listings WHERE id = ?", [listingId]))!;
}

/** Quy ước của kho: tồn = tổng lịch sử kho; đang giữ = tổng số lượng trong các đơn chờ xác nhận. */
export async function expectStockConsistent() {
  const wrong = await select(
    `SELECT l.id, l.stock, l.reserved, COALESCE(t.total, 0) AS history, COALESCE(p.held, 0) AS held
     FROM listings l
     LEFT JOIN (SELECT listing_id, SUM(quantity) AS total FROM inventory_transactions GROUP BY listing_id) t ON t.listing_id = l.id
     LEFT JOIN (SELECT i.listing_id, SUM(i.quantity) AS held FROM order_items i JOIN orders o ON o.id = i.order_id
                WHERE o.status = 'pending' GROUP BY i.listing_id) p ON p.listing_id = l.id
     WHERE l.stock <> COALESCE(t.total, 0) OR l.reserved <> COALESCE(p.held, 0)`,
  );
  expect(wrong).toEqual([]);
}
