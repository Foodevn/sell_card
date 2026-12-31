import mysql, { type PoolConnection, type ResultSetHeader } from "mysql2/promise";

import { config } from "../config";

// Kết nối MySQL. Mọi repository đọc / ghi qua `select`, `execute`; ghi nhiều bảng thì bọc trong `transaction`.
//
// - DATETIME trong database là giờ UTC, đọc ra thành Date. Trong SQL dùng UTC_TIMESTAMP(3), không dùng NOW().
// - DATE đọc ra chuỗi "YYYY-MM-DD"; BOOLEAN (TINYINT(1)) đọc ra true / false; BIGINT, DECIMAL đọc ra số.

export const pool = mysql.createPool({
  ...config.database,
  timezone: "Z",
  dateStrings: ["DATE"],
  decimalNumbers: true,
  // Tham số lỡ là object thì thành chuỗi, không biến thành đoạn SQL.
  stringifyObjects: true,
  connectionLimit: 10,
  typeCast: (field, next) => {
    if (field.type !== "TINY" || field.length !== 1) return next();
    const value = field.string();
    return value === null ? null : value === "1";
  },
});

/** Pool (mỗi câu một kết nối) hoặc kết nối đang mở giao dịch. */
export type Db = Pick<PoolConnection, "query">;

export async function select<Row>(sql: string, params: unknown[] = [], db: Db = pool): Promise<Row[]> {
  const [rows] = await db.query(sql, params);
  return rows as Row[];
}

export async function selectOne<Row>(sql: string, params: unknown[] = [], db: Db = pool): Promise<Row | null> {
  return (await select<Row>(sql, params, db))[0] ?? null;
}

/** INSERT / UPDATE / DELETE. Lưu ý affectedRows đếm dòng khớp điều kiện, kể cả dòng không đổi giá trị. */
export async function execute(sql: string, params: unknown[] = [], db: Db = pool): Promise<ResultSetHeader> {
  const [result] = await db.query(sql, params);
  return result as ResultSetHeader;
}

const errorCode = (error: unknown) => (error as { code?: unknown } | null)?.code;

/** Trùng khóa chính hoặc UNIQUE. */
export const isDuplicateError = (error: unknown) => errorCode(error) === "ER_DUP_ENTRY";

/** MySQL hủy một trong hai giao dịch chờ nhau: chạy lại từ đầu là được. */
const isDeadlock = (error: unknown) => errorCode(error) === "ER_LOCK_DEADLOCK";
const MAX_ATTEMPTS = 3;
const LOCK_WAIT_SECONDS = 10;

/**
 * Chạy `work` trong một giao dịch: lỗi ở đâu thì không có gì được ghi. READ COMMITTED: sau khi chờ khóa thì đọc được
 * dữ liệu mới nhất của giao dịch vừa xong, không phải bản chụp lúc bắt đầu.
 * @param lockName Việc cùng tên phải chạy lần lượt (vd. đếm đơn đang chờ của một số điện thoại). Tối đa 64 ký tự.
 */
export async function transaction<T>(work: (tx: Db) => Promise<T>, lockName?: string): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await runTransaction(work, lockName);
    } catch (error) {
      if (!isDeadlock(error) || attempt >= MAX_ATTEMPTS) throw error;
    }
  }
}

async function runTransaction<T>(work: (tx: Db) => Promise<T>, lockName?: string): Promise<T> {
  const connection = await pool.getConnection();
  let healthy = true;
  try {
    if (lockName) {
      const lock = await selectOne<{ ok: number | null }>("SELECT GET_LOCK(?, ?) AS ok", [lockName, LOCK_WAIT_SECONDS], connection);
      if (lock?.ok !== 1) throw new Error(`Chờ khóa "${lockName}" quá lâu.`);
    }
    try {
      await connection.query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
      await connection.beginTransaction();
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      if (lockName) await connection.query("DO RELEASE_LOCK(?)", [lockName]);
    }
  } catch (error) {
    // Lỗi kết nối (không phải lỗi nghiệp vụ hay lỗi SQL): bỏ kết nối này, không trả về pool khi còn giữ khóa.
    healthy = !(error as { fatal?: boolean } | null)?.fatal;
    throw error;
  } finally {
    if (healthy) connection.release();
    else connection.destroy();
  }
}
