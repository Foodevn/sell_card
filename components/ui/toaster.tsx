'use client'

import { cn } from '@/lib/cn'
import { useUi } from '@/stores/ui'

export function Toaster() {
  const { toasts, dismiss } = useUi()
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end"
    >
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={cn(
            'pointer-events-auto w-full max-w-sm border-l-4 bg-ink px-4 py-3 text-left text-sm text-white shadow-lg',
            t.tone === 'ok' ? 'border-ok' : 'border-danger',
          )}
        >
          {t.message}
        </button>
      ))}
    </div>
  )
}
