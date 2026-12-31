import { useSyncExternalStore } from "react";

import { useMessages } from "@/i18n/messages";

// Đếm ngược tới ngày phát hành (0 giờ, giờ Việt Nam); đã tới ngày thì chỉ ghi ngày phát hành.

function subscribe(callback: () => void) {
  const timer = window.setInterval(callback, 1000);
  return () => window.clearInterval(timer);
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

// [đơn vị, số giây mỗi đơn vị, chia lấy dư cho]
const UNITS = [
  ["days", 86_400, Infinity],
  ["hours", 3_600, 24],
  ["minutes", 60, 60],
  ["seconds", 1, 60],
] as const;

export function PreorderCountdown({ releaseDate }: { releaseDate: string }) {
  const t = useMessages();
  const now = useSyncExternalStore(subscribe, nowInSeconds);
  const target = Math.floor(new Date(`${releaseDate}T00:00:00+07:00`).getTime() / 1000);

  if (target - now <= 0) {
    return <p className="font-mono text-sm text-[#bdbdbd]">{t.common.releasedOn(t.format.date(releaseDate))}</p>;
  }

  const remaining = target - now;
  const parts = UNITS.map(([unit, size, modulo]) => ({ unit, value: Math.floor(remaining / size) % modulo }));

  return (
    <div>
      <p className="sr-only">{t.home.countdown(parts[0].value, parts[1].value)}</p>
      <ol aria-hidden="true" className="flex gap-2">
        {parts.map((part) => (
          <li key={part.unit} className="flex min-w-14 flex-col items-center border border-[#3a3a3a] px-2 py-1.5">
            <span className="tabular font-mono text-2xl leading-none font-bold text-accent">
              {String(part.value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[11px] text-[#bdbdbd]">{t.home.units[part.unit]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
