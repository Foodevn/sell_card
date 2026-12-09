'use client'

import { useState } from 'react'
import { formatVND } from '@/lib/format'

export type DailyPoint = { day: string; revenue: number; orders: number }

const fmtDay = (d: string) => {
  const [, m, day] = d.split('-')
  return `${day}/${m}`
}

/** Cột doanh thu theo ngày: một chuỗi số liệu nên không cần chú giải; rê chuột xem chi tiết, có bảng số liệu bên dưới. */
export function RevenueChart({ data }: { data: DailyPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.revenue), 1)
  const active = hover !== null ? data[hover] : null

  return (
    <figure className="border border-ink bg-white p-4">
      <figcaption className="mb-3 flex items-baseline justify-between gap-2">
        <span className="font-semibold">Doanh thu 14 ngày</span>
        <span className="text-xs text-muted">
          Không tính đơn chờ thanh toán, đã hủy, đã hoàn tiền
        </span>
      </figcaption>
      <div className="relative">
        {/* Đường lưới mờ ở 0, 50%, 100% */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-44">
          {[0, 0.5, 1].map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 border-t border-grid/70"
              style={{ top: `${(1 - t) * 100}%` }}
            >
              <span className="absolute -top-2 right-0 bg-white pl-1 font-mono text-[10px] text-muted">
                {t === 0 ? '0' : formatVND(max * t)}
              </span>
            </div>
          ))}
        </div>
        <div
          className="relative flex h-44 items-end gap-[2px] pr-24"
          onMouseLeave={() => setHover(null)}
        >
          {data.map((d, i) => (
            <button
              key={d.day}
              type="button"
              aria-label={`${fmtDay(d.day)}: ${formatVND(d.revenue)}, ${d.orders} đơn`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="group flex h-full flex-1 items-end focus:outline-none"
            >
              <span
                className="block w-full rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-80 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-ink"
                style={{ height: d.revenue > 0 ? `max(2px, ${(d.revenue / max) * 100}%)` : '0' }}
              />
            </button>
          ))}
        </div>
        {active && hover !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 border border-ink bg-white px-2 py-1 text-xs shadow-sm"
            style={{
              left: `calc(${((hover + 0.5) / data.length) * 100}% - ${((hover + 0.5) / data.length) * 96}px)`,
            }}
          >
            <div className="font-mono text-muted">{fmtDay(active.day)}</div>
            <div className="font-semibold tabular-nums">{formatVND(active.revenue)}</div>
            <div className="text-muted">{active.orders} đơn</div>
          </div>
        )}
        <div className="mt-1 flex gap-[2px] pr-24 font-mono text-[10px] text-muted">
          {data.map((d, i) => (
            <span key={d.day} className="flex-1 text-center">
              {(data.length - 1 - i) % 2 === 0 ? fmtDay(d.day) : ''}
            </span>
          ))}
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs text-muted">Xem bảng số liệu</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead>
            <tr className="font-mono text-[11px] uppercase text-muted">
              <th className="py-1">Ngày</th>
              <th className="py-1 text-right">Doanh thu</th>
              <th className="py-1 text-right">Đơn</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day} className="border-t border-grid">
                <td className="py-1">{fmtDay(d.day)}</td>
                <td className="py-1 text-right">{formatVND(d.revenue)}</td>
                <td className="py-1 text-right">{d.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
