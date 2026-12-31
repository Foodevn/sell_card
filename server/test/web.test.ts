import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import express from "express";
import { afterAll, beforeAll, expect, it } from "vitest";

import { execute, pool } from "../src/db/pool";
import { serveClient } from "../src/web";

// Tiêu đề trang chèn sẵn cho Google, Zalo, Facebook.

let url = "";
let close = () => {};

beforeAll(async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "client-"));
  await mkdir(path.join(dir, "assets"));
  await writeFile(path.join(dir, "index.html"), '<html lang="vi"><head><!--head--><title>x</title><!--/head--></head></html>');
  const app = express();
  serveClient(app, dir);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});
afterAll(async () => {
  close();
  await pool.end();
});

const open = async (pathname: string, cookie = "") => {
  const response = await fetch(url + pathname, { headers: { Cookie: cookie } });
  return { status: response.status, robots: response.headers.get("x-robots-tag"), html: await response.text() };
};

it("trang sản phẩm có tên, giá; ký tự HTML trong tên được đổi", async () => {
  await execute("UPDATE products SET name = 'Pikachu <b>\"$&' WHERE id = 'pkm-sv08-238'");
  const page = await open("/cards/pkm-sv08-238");
  expect(page.status).toBe(200);
  expect(page.html).toContain("<title>Pikachu &lt;b&gt;&quot;$&amp; SV08 · 238/191 · EN · Card Vault</title>");
  expect(page.html).toContain('property="og:title"');
  expect(page.html).not.toContain("<b>");
  await execute("UPDATE products SET name = 'Pikachu ex' WHERE id = 'pkm-sv08-238'");
});

it("đúng ngôn ngữ, đúng mã 404, trang riêng không cho lập chỉ mục", async () => {
  expect((await open("/", "lang=en")).html).toContain('<html lang="en"');
  expect((await open("/cards/khong-co")).status).toBe(404);
  expect((await open("/linh-tinh")).status).toBe(404);
  expect((await open("/checkout/success")).status).toBe(200);
  expect((await open("/admin/orders/CV261210-034/packing-slip")).robots).toBe("noindex");
  expect((await open("/cards")).robots).toBeNull();
  expect((await open("/assets/khong-co.js")).status).toBe(404);
});
