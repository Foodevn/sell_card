import { readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";

/** Tạo lại database test từ đầu, kèm dữ liệu mẫu. Chỉ chạy với database có tên kết thúc bằng _test. */
export default async function setup() {
  const url = new URL(process.env.TEST_DATABASE_URL ?? "mysql://sell_card:sell_card@127.0.0.1:3306/sell_card_test");
  const database = url.pathname.slice(1);
  if (!database.endsWith("_test")) throw new Error(`Database test phải có tên kết thúc bằng _test, đang là "${database}".`);

  url.pathname = "/";
  const connection = await mysql.createConnection({ uri: url.href, multipleStatements: true, charset: "utf8mb4", allowPublicKeyRetrieval: true });
  await connection.query("DROP DATABASE IF EXISTS ??", [database]);
  await connection.query("CREATE DATABASE ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_bin", [database]);
  await connection.query("USE ??", [database]);
  for (const file of ["schema.sql", "seed.sql"]) {
    await connection.query(await readFile(path.join(import.meta.dirname, "../sql", file), "utf8"));
  }
  await connection.end();
}
