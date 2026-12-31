import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { ORDER_CODE_PATTERN } from "@shared/constants/orders";

import { execute } from "../src/db/pool";
import { Browser, expectStockConsistent, nextPhone, orderBody, signIn, stockOf, useServer } from "./helpers";

useServer();

/** Thẻ lẻ, không có đơn mẫu nào giữ. */
const LISTING = "l-pkm-sv08-238-nm";
const PRICE = 3_500_000;
const guest = new Browser();
let staff: Awaited<ReturnType<typeof signIn>>;

beforeAll(async () => {
  staff = await signIn("staff");
});

afterEach(expectStockConsistent);

const place = async (body: unknown, browser = guest) => browser.api("POST", "/api/orders", body);
const changeStatus = (code: string, change: unknown) => staff.browser.api("PATCH", `/api/admin/orders/${code}`, change);
const restock = async (listingId: string, productId: string, quantity: number) => {
  const result = await staff.browser.api("POST", `/api/admin/products/${productId}/stock`, { listingId, type: "purchase", quantity });
  expect(result.status).toBe(200);
};

describe("đặt đơn", () => {
  it("giữ hàng, tính tiền ở server, chưa trừ kho", async () => {
    const before = await stockOf(LISTING);
    const placed = await place(orderBody(LISTING, 1, { insured: true }));
    expect(placed.status).toBe(201);
    expect(placed.body.data.code).toMatch(ORDER_CODE_PATTERN);
    expect(await stockOf(LISTING)).toEqual({ stock: before.stock, reserved: before.reserved + 1 });

    const order = (await guest.api("GET", `/api/orders/${placed.body.data.code}/confirmation`)).body.data;
    // Bảo hiểm 0,5% làm tròn tới nghìn: 17.500 -> 18.000. Phí GHN 35.000.
    expect(order).toMatchObject({ subtotalVnd: PRICE, insuranceVnd: 18_000, shippingFeeVnd: 35_000, totalVnd: PRICE + 53_000, recipient: null });
    expect(order.items[0]).toMatchObject({ name: "Pikachu ex", spec: "SV08 · 238/191 · EN", condition: "NM", quantity: 1 });

    expect((await changeStatus(placed.body.data.code, { status: "cancelled", reason: "Khách đổi ý" })).status).toBe(200);
    expect(await stockOf(LISTING)).toEqual(before);
  });

  it("nhiều người mua cùng lúc không bán vượt tồn kho", async () => {
    await restock(LISTING, "pkm-sv08-238", 3);
    const { stock, reserved } = await stockOf(LISTING);
    const available = stock - reserved;

    const results = await Promise.all(Array.from({ length: available + 7 }, () => place(orderBody(LISTING, 1))));
    const placed = results.filter((result) => result.status === 201);
    expect(placed).toHaveLength(available);
    expect(results.filter((result) => result.status === 409)).toHaveLength(7);
    expect(new Set(placed.map((result) => result.body.data.code)).size).toBe(available);
    expect(await stockOf(LISTING)).toEqual({ stock, reserved: stock });

    // Đơn của nhiều món đặt chéo thứ tự nhau cũng không kẹt.
    for (const { body } of placed) await changeStatus(body.data.code, { status: "cancelled", reason: "Dọn test" });
    const other = "l-pkm-sv08-238-lp";
    await restock(other, "pkm-sv08-238", 10);
    await restock(LISTING, "pkm-sv08-238", 10);
    const lines = [LISTING, other].map((listingId) => ({ listingId, quantity: 1, priceVnd: null }));
    const crossed = await Promise.all(Array.from({ length: 8 }, (_, index) => place(orderBody(LISTING, 1, { lines: index % 2 ? lines : lines.toReversed() }))));
    expect(crossed.map((result) => result.status)).toEqual(Array(8).fill(201));
  });

  it("báo giá đã đổi kèm giá mới, không tạo đơn", async () => {
    const before = await stockOf(LISTING);
    const result = await place(orderBody(LISTING, 1, { lines: [{ listingId: LISTING, quantity: 1, priceVnd: 1000 }] }));
    expect(result.status).toBe(409);
    expect(result.body.currentPrices).toEqual({ [LISTING]: PRICE });
    expect(await stockOf(LISTING)).toEqual(before);
  });

  it("từ chối số lượng quá 4, hàng đã ẩn và dữ liệu sai", async () => {
    expect((await place(orderBody(LISTING, 5))).status).toBe(400);
    const twice = [3, 3].map((quantity) => ({ listingId: LISTING, quantity, priceVnd: null }));
    expect((await place(orderBody(LISTING, 1, { lines: twice }))).status).toBe(400);
    expect((await place(orderBody("l-khong-co", 1))).status).toBe(409);
    expect((await place(orderBody(LISTING, 1, { paymentMethod: "momo" }))).status).toBe(400);
    expect((await place({})).status).toBe(400);
  });

  it("mỗi số điện thoại tối đa 3 đơn chờ, kể cả gửi cùng lúc", async () => {
    const phone = nextPhone();
    const body = () => orderBody("l-acc-toploader-55pt", 1, { recipient: { fullName: "A", phone, province: "Huế", address: "2 Lê Lợi" } });
    const results = await Promise.all(Array.from({ length: 6 }, () => place(body())));
    expect(results.filter((result) => result.status === 201)).toHaveLength(3);
    expect(results.filter((result) => result.status === 429)).toHaveLength(3);
  });

  it("giới hạn 5 đơn / 10 phút theo IP; đơn bị từ chối không tính lượt", async () => {
    const browser = new Browser({ "X-Forwarded-For": "203.0.113.7" });
    const order = () => place(orderBody("l-acc-toploader-55pt", 1), browser);
    for (let i = 0; i < 6; i++) expect((await place(orderBody("l-khong-co", 1), browser)).status).toBe(409);
    for (let i = 0; i < 5; i++) expect((await order()).status).toBe(201);
    expect((await order()).status).toBe(429);
    // Người khác vẫn đặt được.
    expect((await place(orderBody("l-acc-toploader-55pt", 1), new Browser({ "X-Forwarded-For": "203.0.113.8" }))).status).toBe(201);
  });

  it("số thứ tự đơn trong ngày hết ở 999", async () => {
    const day = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
    await execute("UPDATE order_code_counters SET last_number = 998 WHERE day = ?", [day]);
    const last = await place(orderBody("l-acc-toploader-55pt", 1));
    expect(last.body.data.code).toMatch(/-999$/);
    expect((await place(orderBody("l-acc-toploader-55pt", 1))).status).toBe(409);
    await execute("UPDATE order_code_counters SET last_number = 500 WHERE day = ?", [day]);
  });
});

describe("xử lý đơn", () => {
  it("đi hết các bước: trừ kho khi xác nhận, COD thành đã thanh toán, hoàn thì trả kho", async () => {
    const before = await stockOf(LISTING);
    const { code } = (await place(orderBody(LISTING, 2))).body.data;

    expect((await changeStatus(code, { status: "shipping", trackingNumber: "X1" })).status).toBe(409);
    expect((await changeStatus(code, { status: "packing" })).status).toBe(200);
    expect(await stockOf(LISTING)).toEqual({ stock: before.stock - 2, reserved: before.reserved });
    await expectStockConsistent();

    expect((await changeStatus(code, { status: "shipping" })).status).toBe(400);
    expect((await changeStatus(code, { status: "shipping", trackingNumber: "ghn 123" })).status).toBe(200);
    expect((await staff.browser.api("PATCH", `/api/admin/orders/${code}/payment`, { status: "paid" })).status).toBe(409);
    expect((await changeStatus(code, { status: "delivered" })).status).toBe(200);

    let order = (await staff.browser.api("GET", `/api/admin/orders/${code}`)).body.data;
    expect(order).toMatchObject({ status: "delivered", paymentStatus: "paid", trackingNumber: "GHN123" });

    expect((await changeStatus(code, { status: "returned", reason: "Sai tình trạng" })).status).toBe(200);
    expect(await stockOf(LISTING)).toEqual(before);
    expect((await staff.browser.api("PATCH", `/api/admin/orders/${code}/payment`, { status: "refunded" })).status).toBe(200);
    order = (await staff.browser.api("GET", `/api/admin/orders/${code}`)).body.data;
    expect(order.paymentStatus).toBe("refunded");
    expect(order.events.map((event: { status: string }) => event.status)).toEqual(["pending", "packing", "shipping", "delivered", "returned"]);
  });

  it("hai nhân viên bấm xác nhận cùng lúc chỉ trừ kho một lần", async () => {
    const before = await stockOf(LISTING);
    const { code } = (await place(orderBody(LISTING, 1))).body.data;
    const results = await Promise.all([1, 2, 3].map(() => changeStatus(code, { status: "packing" })));
    expect(results.map((result) => result.status).sort()).toEqual([200, 409, 409]);
    expect((await stockOf(LISTING)).stock).toBe(before.stock - 1);
  });
});

describe("tra cứu", () => {
  it("cần đúng cả mã đơn và số điện thoại, che thông tin cá nhân", async () => {
    const body = orderBody("l-acc-toploader-55pt", 1);
    const { code } = (await place(body)).body.data;
    const found = await guest.api("POST", "/api/orders/lookup", { code: code.toLowerCase(), phone: body.recipient.phone });
    expect(found.status).toBe(200);
    expect(found.body.data.recipient.phoneMasked).toContain("***");
    expect(JSON.stringify(found.body)).not.toContain("Tràng Tiền");
    expect((await guest.api("POST", "/api/orders/lookup", { code, phone: "0900000009" })).status).toBe(404);
  });

  it("đơn của tôi chỉ có đơn đặt khi đã đăng nhập", async () => {
    const customer = await signIn();
    const { code } = (await place(orderBody("l-acc-toploader-55pt", 1), customer.browser)).body.data;
    const mine = await customer.browser.api("GET", "/api/account/orders");
    expect(mine.body.data.map((order: { code: string }) => order.code)).toEqual([code]);
    expect((await guest.api("GET", "/api/account/orders")).status).toBe(401);
  });
});
