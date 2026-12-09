'use client'

import { useRef, useState } from 'react'

/**
 * Hiệu ứng holo khi rê chuột: nghiêng nhẹ + vệt sáng cầu vồng.
 * Tắt trên màn hình cảm ứng và khi người dùng bật giảm chuyển động (CSS).
 * Bấm vào ảnh để phóng to.
 */
export function HoloImage({
  children,
  zoomSrc,
  alt,
}: {
  children: React.ReactNode
  zoomSrc?: string | null
  alt: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    ref.current.style.setProperty('--mx', `${x * 100}%`)
    ref.current.style.setProperty('--my', `${y * 100}%`)
    ref.current.style.setProperty('--rx', `${(0.5 - y) * 10}deg`)
    ref.current.style.setProperty('--ry', `${(x - 0.5) * 12}deg`)
    ref.current.style.setProperty('--holo-opacity', '1')
  }
  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--holo-opacity', '0')
  }

  return (
    <>
      <div
        ref={ref}
        className="holo relative cursor-zoom-in"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={() => zoomSrc && setZoom(true)}
      >
        {children}
      </div>
      {zoom && zoomSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/85 p-4"
          onClick={() => setZoom(false)}
        >
          {/* Ảnh gốc độ phân giải cao để soi chi tiết. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoomSrc} alt={alt} className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </>
  )
}
