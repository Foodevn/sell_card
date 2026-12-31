import { readFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import mysql, { type Connection } from "mysql2/promise";

import { config } from "../src/config";

// npm run db:init   : tạo database (nếu tài khoản MySQL có quyền) và các bảng còn thiếu
// npm run db:seed   : thêm dữ liệu mẫu, chỉ khi chưa có sản phẩm nào
// npm run db:reset  : XÓA HẾT bảng của web rồi tạo lại (hỏi xác nhận; bỏ qua câu hỏi bằng --yes)

const url = new URL(config.database.uri);
const database = decodeURIComponent(url.pathname.slice(1));

const readSql = (name: string) => readFile(path.join(import.meta.dirname, "../sql", name), "utf8");

async function connect(): Promise<Connection> {
  // mysql2 ghi thêm tên database vào object nhận được, nên mỗi lần gọi một object mới.
  const open = (uri: string) => mysql.createConnection({ ...config.database, uri, multipleStatements: true });
  try {
    return await open(url.href);
  } catch (error) {
    if ((error as { code?: string }).code !== "ER_BAD_DB_ERROR") throw error;
    const server = new URL(url);
    server.pathname = "/";
    const connection = await open(server.href);
    await connection.query("CREATE DATABASE ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_bin", [database]);
    await connection.query("USE ??", [database]);
    console.info(`Đã tạo database ${database}.`);
    return connection;
  }
}

async function init(connection: Connection) {
  await connection.query(await readSql("schema.sql"));
  console.info("Các bảng đã sẵn sàng.");
}

async function seed(connection: Connection) {
  const [rows] = await connection.query("SELECT 1 FROM products LIMIT 1");
  if ((rows as unknown[]).length > 0) throw new Error("Database đã có sản phẩm: dữ liệu mẫu chỉ thêm vào database trống.");
  await connection.query(await readSql("seed.sql"));
  console.info("Đã thêm dữ liệu mẫu.");
}

async function confirmReset(): Promise<boolean> {
  if (process.argv.includes("--yes")) return true;
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await terminal.question(`Xóa HẾT dữ liệu trong ${database} (${url.host})? Gõ tên database để xác nhận: `);
  terminal.close();
  return answer.trim() === database;
}

async function reset(connection: Connection) {
  if (!(await confirmReset())) throw new Error("Không xóa gì.");
  // Chỉ xóa bảng của web này, phòng khi database dùng chung với phần mềm khác.
  const tables = [...(await readSql("schema.sql")).matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map(([, name]) => name);
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  await connection.query("DROP VIEW IF EXISTS user_overview");
  await connection.query("DROP TABLE IF EXISTS ??", [tables]);
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");
  await init(connection);
}

const COMMANDS: Record<string, (connection: Connection) => Promise<void>> = { init, seed, reset };

const command = COMMANDS[process.argv[2] ?? ""];
if (!command) throw new Error(`Dùng: db.ts ${Object.keys(COMMANDS).join(" | ")}`);

const connection = await connect().catch((error: Error) => {
  console.error(`Không kết nối được MySQL (${url.host}): ${error.message}\nKiểm tra DATABASE_URL trong server/.env.`);
  process.exit(1);
});
try {
  await command(connection);
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  await connection.end();
}
