import { execute, pool, selectOne, type Db } from "../db/pool";

/**
 * Ghi thêm 1 lần, trả về false nếu đã quá `limit` lần trong khoảng `windowSeconds` hiện tại.
 * Truyền `db` là giao dịch đang mở thì giao dịch bị hủy là lượt đếm cũng hoàn lại.
 */
export async function hitRateLimit(key: string, limit: number, windowSeconds: number, db: Db = pool): Promise<boolean> {
  const bucket = `${key}:${windowSeconds}`;
  const windowStart = new Date(Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds * 1000);
  await execute(
    "INSERT INTO rate_limits (bucket, window_start, hits) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE hits = hits + 1",
    [bucket, windowStart],
    db,
  );
  const row = await selectOne<{ hits: number }>("SELECT hits FROM rate_limits WHERE bucket = ? AND window_start = ?", [bucket, windowStart], db);
  return (row?.hits ?? 1) <= limit;
}

/** Dọn dòng cũ (khoảng dài nhất đang dùng là 1 ngày). */
export async function deleteOldRateLimits(): Promise<void> {
  await execute("DELETE FROM rate_limits WHERE window_start < UTC_TIMESTAMP() - INTERVAL 2 DAY");
}
