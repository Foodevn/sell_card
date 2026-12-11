"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";

import { formatMonthShort, formatVnd } from "@/lib/format";
import type { PricePoint } from "@/models/card.model";

// Biểu đồ lịch sử giá: một chuỗi nên không cần chú thích (tiêu đề đã gọi tên).
// Đường giá màu mực (#111): cam #FF6B1A trên nền xám chỉ đạt 2.3:1, dưới mức 3:1 cho nét đồ hoạ.
// Đường vẽ bằng SVG co giãn (nét không giãn), chữ và điểm vẽ bằng HTML để không bị méo.
// Rê chuột hoặc dùng phím mũi tên để xem từng tháng; bảng số liệu nằm ngay dưới.

const X_PAD = 4; // % lề trái/phải của vùng vẽ

function niceStep(range: number): number {
  const raw = range / 3;
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * power;
}

function axisLabel(value: number, inMillions: boolean): string {
  if (inMillions) return `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  return `${(value / 1_000).toLocaleString("vi-VN", { maximumFractionDigits: 0 })}k`;
}

export function PriceHistoryChart({ points }: { points: PricePoint[] }) {
  const [active, setActive] = useState<number | null>(null);

  if (points.length < 2) {
    return <p className="px-4 py-10 text-center text-mute sm:px-6">Chưa đủ dữ liệu giá cho sản phẩm này.</p>;
  }

  const prices = points.map((point) => point.priceVnd);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const step = niceStep(Math.max(high - low, high * 0.1));
  const yMin = Math.max(0, Math.floor((low - step * 0.25) / step) * step);
  const yMax = Math.ceil((high + step * 0.25) / step) * step;
  const ticks = Array.from({ length: Math.round((yMax - yMin) / step) + 1 }, (_, i) => yMin + i * step);
  const inMillions = yMax >= 1_000_000;

  const x = (index: number) => X_PAD + (index * (100 - X_PAD * 2)) / (points.length - 1);
  const y = (value: number) => 100 - ((value - yMin) / (yMax - yMin)) * 100;
  const path = points.map((point, index) => `${x(index)},${y(point.priceVnd)}`).join(" ");

  const first = points[0];
  const last = points[points.length - 1];
  const change = Math.round(((last.priceVnd - first.priceVnd) / first.priceVnd) * 100);
  const summary =
    change === 0
      ? `Giá đi ngang từ ${formatMonthShort(first.month)} đến nay.`
      : `Giá ${change > 0 ? "tăng" : "giảm"} ${Math.abs(change)}% từ ${formatMonthShort(first.month)} đến nay.`;

  function nearestIndex(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = ((event.clientX - rect.left) / rect.width) * 100;
    const index = Math.round(((percent - X_PAD) / (100 - X_PAD * 2)) * (points.length - 1));
    return Math.max(0, Math.min(points.length - 1, index));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = active ?? points.length - 1;
    const next =
      event.key === "ArrowLeft" ? current - 1 : event.key === "ArrowRight" ? current + 1 : event.key === "Home" ? 0 : event.key === "End" ? points.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setActive(Math.max(0, Math.min(points.length - 1, next)));
  }

  const shown = active ?? null;

  return (
    <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
      <p className="text-sm">{summary}</p>

      <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] grid-rows-[13rem_auto]">
        {/* Trục giá */}
        <div aria-hidden="true" className="relative">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="tabular absolute right-2 -translate-y-1/2 font-mono text-[11px] text-mute"
              style={{ top: `${y(tick)}%` }}
            >
              {axisLabel(tick, inMillions)}
            </span>
          ))}
        </div>

        {/* Vùng vẽ */}
        <div
          tabIndex={0}
          role="group"
          aria-label="Biểu đồ lịch sử giá. Dùng phím mũi tên trái phải để xem từng tháng."
          onPointerMove={(event) => setActive(nearestIndex(event))}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive((current) => current ?? points.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
          className="relative touch-pan-y border-b border-l border-ink focus-visible:outline-offset-4"
        >
          {ticks.map((tick) => (
            <span
              key={tick}
              aria-hidden="true"
              className="absolute inset-x-0 h-px bg-rule"
              style={{ top: `${y(tick)}%` }}
            />
          ))}

          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            <polyline
              points={path}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {shown !== null && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 w-px bg-ink/50"
              style={{ left: `${x(shown)}%` }}
            />
          )}

          {points.map((point, index) => {
            const isLast = index === points.length - 1;
            const isActive = index === shown;
            return (
              <span
                key={point.month}
                aria-hidden="true"
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-ground ${
                  isActive ? "size-3" : isLast ? "size-2.5" : "size-2"
                }`}
                style={{ left: `${x(index)}%`, top: `${y(point.priceVnd)}%` }}
              />
            );
          })}

          {/* Nhãn trực tiếp: giá hiện tại ở cuối đường */}
          {shown === null && (
            <span
              aria-hidden="true"
              className="tabular absolute -translate-x-full -translate-y-[160%] pr-1 text-sm font-semibold whitespace-nowrap"
              style={{ left: `${x(points.length - 1)}%`, top: `${y(last.priceVnd)}%` }}
            >
              {formatVnd(last.priceVnd)}
            </span>
          )}

          {/* Tooltip: giá trước, tháng sau */}
          <div aria-live="polite" className="sr-only">
            {shown !== null && `${formatMonthShort(points[shown].month)}: ${formatVnd(points[shown].priceVnd)}`}
          </div>
          {shown !== null && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1 z-10 flex flex-col border border-ink bg-ground px-2.5 py-1.5 shadow-[3px_3px_0_var(--color-ink)]"
              style={
                x(shown) > 60
                  ? { right: `calc(${100 - x(shown)}% + 10px)` }
                  : { left: `calc(${x(shown)}% + 10px)` }
              }
            >
              <span className="tabular text-sm font-bold whitespace-nowrap">{formatVnd(points[shown].priceVnd)}</span>
              <span className="font-mono text-[11px] text-mute">
                Tháng {Number(points[shown].month.slice(5))}/{points[shown].month.slice(0, 4)}
              </span>
            </div>
          )}
        </div>

        {/* Trục tháng */}
        <div aria-hidden="true" />
        <div aria-hidden="true" className="relative h-7">
          {points.map((point, index) => (
            <span
              key={point.month}
              className="absolute top-1.5 -translate-x-1/2 font-mono text-[11px] text-mute"
              style={{ left: `${x(index)}%` }}
            >
              {formatMonthShort(point.month)}
            </span>
          ))}
        </div>
      </div>

      <details className="group text-sm">
        <summary className="inline-flex min-h-11 items-center font-mono text-sm underline underline-offset-2">
          Xem dạng bảng
        </summary>
        <table className="tabular mt-2 w-full max-w-sm border-collapse text-left">
          <caption className="sr-only">Giá theo tháng</caption>
          <thead>
            <tr className="border-b border-ink font-mono text-xs text-mute">
              <th scope="col" className="py-1.5 font-normal">Tháng</th>
              <th scope="col" className="py-1.5 text-right font-normal">Giá</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.month} className="border-b border-rule">
                <td className="py-1.5">
                  {Number(point.month.slice(5))}/{point.month.slice(0, 4)}
                </td>
                <td className="py-1.5 text-right">{formatVnd(point.priceVnd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
