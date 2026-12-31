/** Việt Nam dùng UTC+7 quanh năm (không đổi giờ mùa hè). */
const VIETNAM_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function todayInVietnam(): string {
  return new Date(Date.now() + VIETNAM_UTC_OFFSET_MS).toISOString().slice(0, 10);
}
