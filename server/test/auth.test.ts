import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { execute, selectOne } from "../src/db/pool";
import type { Mail } from "../src/lib/mailer";
import { Browser, createUser, orderBody, PASSWORD, signIn, useServer } from "./helpers";

const mails: Mail[] = [];
let mailFails = false;
vi.mock("../src/lib/mailer", () => ({
  sendMail: async (mail: Mail) => {
    if (mailFails) throw new Error("SMTP hỏng");
    mails.push(mail);
  },
}));

useServer();

beforeEach(() => {
  mails.length = 0;
  mailFails = false;
});

/** Đường dẫn trong thư mới nhất gửi tới email này. */
async function linkFor(email: string): Promise<URL> {
  await vi.waitFor(() => expect(mails.some((mail) => mail.to === email)).toBe(true));
  return new URL(/http:\S+/.exec(mails.findLast((mail) => mail.to === email)!.text)![0]);
}
const sessionOf = async (browser: Browser) => (await browser.api("GET", "/api/session")).body.data.user;
const login = (browser: Browser, email: string, password = PASSWORD) => browser.api("POST", "/api/auth/login", { email, password });

describe("đăng ký", () => {
  const input = { fullName: "  Trần   Thị B ", email: "Tran.B@Example.com", phone: "+84 901 234 567", password: "mat-khau-moi", marketing: true };

  it("phải xác minh email rồi mới đăng nhập được", async () => {
    const browser = new Browser();
    expect((await browser.api("POST", "/api/auth/signup", { ...input, next: "/cart" })).status).toBe(201);
    expect(await sessionOf(browser)).toBeNull();

    const link = await linkFor("tran.b@example.com");
    // Chưa xác minh mà đăng nhập đúng mật khẩu: từ chối và gửi lại link.
    expect((await login(browser, input.email, input.password)).status).toBe(403);
    expect(mails).toHaveLength(2);
    for (let i = 0; i < 2; i++) {
      const confirmed = await browser.request(link.pathname + link.search);
      expect(confirmed.headers.get("location")).toBe("/login?notice=verified&next=%2Fcart");
    }
    expect((await login(browser, input.email, input.password)).status).toBe(200);
    expect(await sessionOf(browser)).toMatchObject({ email: "tran.b@example.com", fullName: "Trần Thị B", phone: "0901234567", role: "customer" });

    expect((await browser.api("POST", "/api/auth/signup", input)).status).toBe(409);
  });

  it("không gửi được email thì không giữ tài khoản dở dang", async () => {
    mailFails = true;
    const email = "hong@example.com";
    expect((await new Browser().api("POST", "/api/auth/signup", { ...input, email })).status).toBe(502);
    expect(await selectOne("SELECT id FROM users WHERE email = ?", [email])).toBeNull();
  });

  it("không tự đặt được vai trò, từ chối mật khẩu ngắn hoặc quá dài", async () => {
    const email = "vai-tro@example.com";
    await new Browser().api("POST", "/api/auth/signup", { ...input, email, role: "admin" });
    expect(await selectOne("SELECT role FROM users WHERE email = ?", [email])).toEqual({ role: "customer" });
    expect((await new Browser().api("POST", "/api/auth/signup", { ...input, email: "x1@example.com", password: "ngan" })).status).toBe(400);
    expect((await new Browser().api("POST", "/api/auth/signup", { ...input, email: "x2@example.com", password: "a".repeat(73) })).status).toBe(400);
  });
});

describe("đăng nhập", () => {
  it("sai mật khẩu và email lạ báo giống nhau; đăng xuất thì phiên hết dùng được", async () => {
    const user = await signIn();
    const wrong = await login(new Browser(), user.email, "sai-mat-khau");
    const unknown = await login(new Browser(), "khong-co@example.com");
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(wrong.body).toEqual(unknown.body);

    expect(await sessionOf(user.browser)).toMatchObject({ id: user.id });
    await user.browser.api("POST", "/api/auth/logout");
    expect(user.browser.hasCookie("sell_card_session")).toBe(false);
    expect(await selectOne("SELECT user_id FROM sessions WHERE user_id = ?", [user.id])).toBeNull();
  });

  it("câu lỗi theo ngôn ngữ đang xem", async () => {
    const browser = new Browser();
    browser.setCookie("lang", "en");
    expect((await login(browser, "khong-co@example.com")).body.error).toBe("Incorrect email or password.");
  });

  it("giới hạn số lần thử theo IP và email", async () => {
    const { email } = await createUser();
    const browser = new Browser({ "X-Forwarded-For": "198.51.100.4" });
    for (let i = 0; i < 10; i++) expect((await login(browser, email, "sai-mat-khau")).status).toBe(401);
    expect((await login(browser, email)).status).toBe(429);
    expect((await login(new Browser({ "X-Forwarded-For": "198.51.100.5" }), email)).status).toBe(200);
  }, 20_000);

  it("phiên hết hạn thì coi như chưa đăng nhập", async () => {
    const user = await signIn();
    await execute("UPDATE sessions SET expires_at = UTC_TIMESTAMP(3) - INTERVAL 1 SECOND WHERE user_id = ?", [user.id]);
    expect(await sessionOf(user.browser)).toBeNull();
  });
});

describe("quên mật khẩu", () => {
  it("link dùng một lần, đăng xuất thiết bị khác, đăng nhập luôn", async () => {
    const user = await signIn();
    const browser = new Browser();
    expect((await browser.api("POST", "/api/auth/forgot-password", { email: user.email })).status).toBe(200);
    const token = (await linkFor(user.email)).searchParams.get("token");
    expect((await browser.api("POST", "/api/auth/reset-password/check", { token })).body.data).toEqual({ email: user.email });

    const reset = () => browser.api("POST", "/api/auth/reset-password", { token, password: "mat-khau-khac" });
    const results = await Promise.all([reset(), reset()]);
    expect(results.map((result) => result.status).sort()).toEqual([200, 400]);
    expect(await sessionOf(browser)).toMatchObject({ id: user.id });
    expect(await sessionOf(user.browser)).toBeNull();
    expect((await login(new Browser(), user.email)).status).toBe(401);
    expect((await login(new Browser(), user.email, "mat-khau-khac")).status).toBe(200);
  });

  it("email lạ vẫn trả lời như thường nhưng không gửi thư", async () => {
    expect((await new Browser().api("POST", "/api/auth/forgot-password", { email: "la@example.com" })).status).toBe(200);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(mails).toEqual([]);
  });
});

describe("Google", () => {
  const realFetch = globalThis.fetch;
  let profile: Record<string, unknown> = {};
  beforeEach(() => {
    vi.stubGlobal("fetch", (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "https://oauth2.googleapis.com/token") return Promise.resolve(Response.json({ access_token: "token" }));
      if (url.includes("googleapis.com")) return Promise.resolve(Response.json(profile));
      return realFetch(input, init);
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  async function signInWithGoogle(browser: Browser, changeState = (state: string) => state) {
    const started = await browser.request("/auth/google?next=/account/orders");
    const target = new URL(started.headers.get("location")!);
    expect(target.origin).toBe("https://accounts.google.com");
    expect(target.searchParams.get("redirect_uri")).toBe("http://shop.test/auth/google/callback");
    const state = changeState(target.searchParams.get("state")!);
    return (await browser.request(`/auth/google/callback?code=abc&state=${state}`)).headers.get("location");
  }

  it("tạo tài khoản lần đầu, lần sau vào đúng tài khoản đó", async () => {
    profile = { sub: "g-1", email: "G1@example.com", email_verified: true, name: "Người Google" };
    const browser = new Browser();
    expect(await signInWithGoogle(browser)).toBe("/account/orders");
    const user = await sessionOf(browser);
    expect(user).toMatchObject({ email: "g1@example.com", fullName: "Người Google" });
    const again = new Browser();
    await signInWithGoogle(again);
    expect((await sessionOf(again)).id).toBe(user.id);
  });

  it("nối vào tài khoản trùng email; tài khoản chưa xác minh thì bỏ mật khẩu người khác đặt", async () => {
    const squatted = await createUser("customer", { email: "chu-email@example.com", verified: false });
    profile = { sub: "g-2", email: "chu-email@example.com", email_verified: true, name: "Chủ Email" };
    const browser = new Browser();
    await signInWithGoogle(browser);
    expect((await sessionOf(browser)).id).toBe(squatted.id);
    expect((await login(new Browser(), squatted.email)).status).toBe(401);
  });

  it("email Google chưa xác minh thì không nối vào tài khoản có sẵn", async () => {
    const victim = await createUser();
    profile = { sub: "g-3", email: victim.email, email_verified: false, name: "Kẻ Giả" };
    const browser = new Browser();
    await signInWithGoogle(browser);
    expect((await sessionOf(browser)).id).not.toBe(victim.id);
  });

  it("sai state thì không đăng nhập", async () => {
    const browser = new Browser();
    expect(await signInWithGoogle(browser, () => "gia-mao")).toBe("/login?notice=oauth&next=%2Faccount%2Forders");
    expect(await sessionOf(browser)).toBeNull();
  });
});

describe("phân quyền", () => {
  it("API quản trị: khách 401, người dùng thường 403, nhân viên được", async () => {
    const customer = await signIn();
    const staff = await signIn("staff");
    for (const path of ["/api/admin/orders", "/api/admin/products", "/api/admin/product-options", "/api/admin/users"]) {
      expect((await new Browser().api("GET", path)).status).toBe(401);
      expect((await customer.browser.api("GET", path)).status).toBe(403);
      expect((await staff.browser.api("GET", path)).status).toBe(200);
    }
    expect((await customer.browser.api("PATCH", "/api/admin/orders/CV261210-034", { status: "packing" })).status).toBe(403);
  });

  it("đổi vai trò: chỉ quản trị, không tự đổi mình; khóa có hiệu lực ngay", async () => {
    const admin = await signIn("admin");
    const staff = await signIn("staff");
    const target = await signIn();
    const update = (browser: Browser, id: string, body: unknown) => browser.api("PATCH", `/api/admin/users/${id}`, body);
    expect((await update(staff.browser, target.id, { role: "staff" })).status).toBe(403);
    expect((await update(admin.browser, admin.id, { role: "customer" })).status).toBe(403);
    expect((await update(admin.browser, target.id, { role: "staff" })).body.data.role).toBe("staff");
    expect((await target.browser.api("GET", "/api/admin/orders")).status).toBe(200);

    expect((await update(staff.browser, admin.id, { locked: true })).status).toBe(403);
    expect((await update(staff.browser, target.id, { locked: true })).body.data.status).toBe("locked");
    expect((await target.browser.api("GET", "/api/admin/orders")).status).toBe(401);
    expect((await login(new Browser(), target.email)).status).toBe(403);
    expect((await update(staff.browser, target.id, { locked: false })).status).toBe(200);
    expect((await login(new Browser(), target.email)).status).toBe(200);
  });

  it("hai quản trị hạ quyền nhau cùng lúc vẫn còn một quản trị", async () => {
    await execute("UPDATE users SET role = 'staff' WHERE role = 'admin'");
    const [a, b] = [await signIn("admin"), await signIn("admin")];
    const demote = (from: typeof a, to: typeof a) => from.browser.api("PATCH", `/api/admin/users/${to.id}`, { role: "customer" });
    await Promise.all([demote(a, b), demote(b, a)]);
    expect(await selectOne("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")).toEqual({ count: 1 });
  });

  it("chặn lệnh gửi từ trang web khác", async () => {
    const user = await signIn();
    const send = (origin: string) => user.browser.request("/api/orders", { method: "POST", body: orderBody("l-acc-toploader-55pt", 1), headers: { Origin: origin } });
    expect((await send("https://evil.example")).status).toBe(403);
    expect((await send("null")).status).toBe(403);
    expect((await send("http://shop.test")).status).toBe(201);
  });

  it("nhân viên không thấy ghi chú nội bộ lọt sang khách", async () => {
    const user = await signIn();
    await execute("UPDATE users SET note = 'ghi chú kín' WHERE id = ?", [user.id]);
    expect(JSON.stringify(await user.browser.api("GET", "/api/session"))).not.toContain("ghi chú kín");
  });
});
