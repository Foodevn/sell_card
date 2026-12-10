"use client";

import { useSyncExternalStore } from "react";

import { formatDate } from "@/lib/format";

// Đếm ngược tới ngày phát hành. Server không biết giờ của người xem nên chỉ in ngày phát hành;
// trình duyệt thay bằng đồng hồ đếm ngược sau khi hydrate.

function subscribe(callback: () => void) {
  const timer = window.setInterval(callback, 1000);
  return () => window.clearInterval(timer);
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

// [số giây mỗi đơn vị, chia lấy dư cho, nhãn]
const UNITS: Array<[number, number, string]> = [
  [86_400, Infinity, "ngày"],
  [3_600, 24, "giờ"],
  [60, 60, "phút"],
  [1, 60, "giây"],
];

export function PreorderCountdown({ releaseDate }: { releaseDate: string }) {
  const now = useSyncExternalStore(subscribe, nowInSeconds, () => null);
  const target = Math.floor(new Date(`${releaseDate}T00:00:00+07:00`).getTime() / 1000);

  if (now === null || target - now <= 0) {
    return <p className="font-mono text-sm text-[#bdbdbd]">Phát hành {formatDate(releaseDate)}</p>;
  }

  const remaining = target - now;
  const parts = UNITS.map(([size, modulo, label]) => ({ label, value: Math.floor(remaining / size) % modulo }));

  return (
    <div>
      <p className="sr-only">Còn {parts[0].value} ngày {parts[1].value} giờ nữa phát hành.</p>
      <ol aria-hidden="true" className="flex gap-2">
        {parts.map((part) => (
          <li key={part.label} className="flex min-w-14 flex-col items-center border border-[#3a3a3a] px-2 py-1.5">
            <span className="tabular font-mono text-2xl leading-none font-bold text-accent">
              {String(part.value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[11px] text-[#bdbdbd]">{part.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
