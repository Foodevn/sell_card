'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

/**
 * Điện thoại: nút "Bộ lọc" mở bảng trượt từ dưới lên (máy tính dùng cột trái, xem ListingLayout).
 * Nội dung bộ lọc là Server Component truyền vào qua children.
 */
export function FilterSheet({ count, children }: { count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Đóng bảng sau khi chọn một bộ lọc (URL đổi): chỉnh state ngay khi render, không cần effect.
  const url = `${pathname}?${searchParams}`
  const [lastUrl, setLastUrl] = useState(url)
  if (url !== lastUrl) {
    setLastUrl(url)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 shrink-0 items-center gap-2 border border-ink bg-white px-3 text-sm font-semibold lg:hidden"
        aria-haspopup="dialog"
      >
        Bộ lọc
        {count > 0 && (
          <span className="bg-accent px-1.5 font-mono text-xs text-white">{count}</span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc"
        >
          <button
            className="absolute inset-0 bg-black/40"
            aria-label="Đóng bộ lọc"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto border-t-2 border-ink bg-bg p-4 pb-8">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider">Bộ lọc</span>
              <button onClick={() => setOpen(false)} className="h-9 border border-ink px-3 text-sm">
                Xong
              </button>
            </div>
            {children}
          </div>
        </div>
      )}
    </>
  )
}
