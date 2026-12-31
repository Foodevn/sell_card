import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { config } from "../src/config";
import { selectOne } from "../src/db/pool";
import { Browser, expectStockConsistent, signIn, stockOf, useServer } from "./helpers";

useServer();

let staff: Browser;
const guest = new Browser();

beforeAll(async () => {
  staff = (await signIn("staff")).browser;
});
afterEach(expectStockConsistent);

const newCard = (overrides: Record<string, unknown> = {}) => ({
  typeCode: "SINGLE",
  name: "Thẻ Thử",
  setId: 1,
  newSet: null,
  number: "900/191",
  rarity: "rare",
  language: "EN",
  finish: "holo",
  firstEdition: false,
  grade: null,
  listings: [
    { condition: "LP", priceVnd: 80_000, stock: 0, unitCostVnd: null },
    { condition: "NM", priceVnd: 100_000, stock: 2, unitCostVnd: 60_000 },
  ],
  ...overrides,
});
const create = (body: unknown) => staff.api("POST", "/api/admin/products", body);
const shopCard = async (id: string) => guest.api("GET", `/api/cards/${id}`);

describe("thêm và sửa sản phẩm", () => {
  it("thêm thẻ lẻ: có mã, tồn đầu kỳ, giá theo dõi tình trạng tốt nhất, hiện ngay trên shop", async () => {
    const created = await create(newCard());
    expect(created.status).toBe(201);
    const { id } = created.body.data;
    expect(id).toBe("sv08-900-191-the-thu");
    expect(await stockOf(`l-${id}-nm`)).toEqual({ stock: 2, reserved: 0 });
    const price = await selectOne("SELECT price_condition, h.price FROM products p JOIN price_history h ON h.product_id = p.id WHERE p.id = ?", [id]);
    expect(price).toEqual({ price_condition: "NM", price: 100_000 });

    const { card } = (await shopCard(id)).body.data;
    expect(card).toMatchObject({ rarity: "Rare", priceVnd: 100_000, inStock: true });
    // Khách không thấy số tồn thật.
    expect(card.listings.map((listing: { stock: string }) => listing.stock)).toEqual(["low", "out"]);

    // Cùng lá, cùng bản in thì không tạo trang thứ hai; bản tiếng Nhật thì được và nối nhóm.
    expect((await create(newCard())).status).toBe(409);
    const japanese = await create(newCard({ language: "JP" }));
    expect(japanese.status).toBe(201);
    expect((await shopCard(id)).body.data.versions.map((item: { id: string }) => item.id)).toEqual([japanese.body.data.id]);
  });

  it("tạo set mới cùng sản phẩm; lỗi thì không để lại set thừa", async () => {
    const newSet = { game: "pokemon", code: "tst1", name: "Set Thử", releaseDate: "2099-01-31" };
    // Hàng seal không có tình trạng: hỏng ở bước lưu giá, sau khi đã tạo set.
    const broken = await create(newCard({ setId: null, newSet, listings: [{ condition: null, priceVnd: 1000, stock: 0, unitCostVnd: null }] }));
    expect(broken.status).toBe(400);
    expect(await selectOne("SELECT id FROM card_sets WHERE code = 'TST1'")).toBeNull();

    const created = await create(newCard({ setId: null, newSet }));
    expect(created.status).toBe(201);
    expect((await shopCard(created.body.data.id)).body.data.card.preorderReleaseDate).toBe("2099-01-31");
    expect((await create(newCard({ setId: null, newSet, number: "2" }))).status).toBe(409);
  });

  it("sửa thông tin giữ nguyên mã, không đổi được nhóm", async () => {
    const { id } = (await create(newCard({ number: "901/191" }))).body.data;
    const info = newCard({ number: "901/191", name: "Tên Mới" });
    expect((await staff.api("PUT", `/api/admin/products/${id}`, info)).status).toBe(200);
    expect((await shopCard(id)).body.data.card.name).toBe("Tên Mới");
    expect((await staff.api("PUT", `/api/admin/products/${id}`, { ...info, typeCode: "BOOSTER_BOX" })).status).toBe(400);
    expect((await staff.api("PUT", "/api/admin/products/khong-co", info)).status).toBe(404);
  });
});

describe("giá, tồn kho, ẩn", () => {
  it("đổi giá thấy ngay; không ẩn được lựa chọn cuối cùng; ẩn cả sản phẩm thì khách không thấy", async () => {
    const { id } = (await create(newCard({ number: "902/191" }))).body.data;
    const save = (condition: string, priceVnd: number, isActive: boolean) =>
      staff.api("PUT", `/api/admin/products/${id}/listings`, { condition, priceVnd, isActive });
    expect((await save("NM", 123_000, true)).status).toBe(200);
    expect((await shopCard(id)).body.data.card.priceVnd).toBe(123_000);
    expect((await save("LP", 80_000, false)).status).toBe(200);
    expect((await save("NM", 123_000, false)).status).toBe(409);

    expect((await staff.api("PATCH", `/api/admin/products/${id}`, { isActive: false })).status).toBe(200);
    expect((await shopCard(id)).status).toBe(404);
    expect((await staff.api("GET", `/api/admin/products/${id}`)).body.data.isActive).toBe(false);
  });

  it("không bớt kho vào phần đang giữ cho đơn chờ", async () => {
    // Slab mẫu: tồn 1, đang giữ 1 cho đơn CV261209-033.
    const adjust = (quantity: number, type = "adjustment") =>
      staff.api("POST", "/api/admin/products/pkm-sv08-238-psa10/stock", { listingId: "l-pkm-sv08-238-psa10", type, quantity, note: "Kiểm kho" });
    expect((await adjust(-1)).status).toBe(409);
    // Mỗi số chứng nhận là một thẻ duy nhất.
    expect((await adjust(1, "purchase")).status).toBe(409);
  });
});

describe("ảnh sản phẩm", () => {
  const upload = (bytes: Uint8Array<ArrayBuffer>, type: string) => {
    const form = new FormData();
    form.set("file", new File([bytes], "anh.jpg", { type }));
    return staff.api("POST", "/api/admin/products/pkm-sv08-238/image", form);
  };
  const imageUrl = async () => (await shopCard("pkm-sv08-238")).body.data.card.imageUrl as string | null;

  it("thu nhỏ thành WebP, phục vụ được, thay ảnh thì xóa file cũ", async () => {
    const photo = new Uint8Array(await sharp({ create: { width: 1200, height: 1680, channels: 3, background: "#c33" } }).jpeg().toBuffer());
    expect((await upload(photo, "image/jpeg")).status).toBe(200);
    const first = (await imageUrl())!;
    const served = await guest.request(first);
    expect(served.headers.get("content-type")).toBe("image/webp");
    expect((await sharp(Buffer.from(await served.arrayBuffer())).metadata()).width).toBe(900);
    const small = await guest.request(first.replace("-900.webp", "-160.webp"));
    expect((await sharp(Buffer.from(await small.arrayBuffer())).metadata()).width).toBe(160);

    expect((await upload(photo, "image/jpeg")).status).toBe(200);
    expect(existsSync(path.join(config.uploadDir, first.replace("/uploads", "")))).toBe(false);
    expect((await staff.api("DELETE", "/api/admin/products/pkm-sv08-238/image")).status).toBe(200);
    expect(await imageUrl()).toBeNull();
  });

  it("từ chối file không phải ảnh và file quá lớn", async () => {
    expect((await upload(new TextEncoder().encode("<svg onload=alert(1)>"), "image/jpeg")).status).toBe(400);
    expect((await upload(new Uint8Array(4 * 1024 * 1024 + 1), "image/jpeg")).status).toBe(400);
  });
});

describe("danh mục", () => {
  it("tìm không dấu, gõ sai một chữ, lọc theo giá và tình trạng", async () => {
    const list = async (query: string) => (await guest.api("GET", `/api/cards?${query}`)).body;
    expect((await list("q=pikachu")).meta.total).toBeGreaterThan(0);
    expect((await list("q=pikachuu")).meta.total).toBe((await list("q=pikachu")).meta.total);
    const filtered = await list("cond=NM&max=100000");
    expect(filtered.data.length).toBeGreaterThan(0);
    for (const card of filtered.data) expect(card).toMatchObject({ condition: "NM" });
    expect((await guest.api("GET", "/api/cards?limit=1000")).status).toBe(400);
  });
});
