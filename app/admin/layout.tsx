import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { requireStaff } from '@/lib/auth'
import { AdminNav, AdminNavLinks } from '@/components/admin/admin-nav'

export const metadata: Metadata = {
  title: { default: 'Quản trị', template: '%s · Quản trị' },
  robots: { index: false },
}

/** Chặn trang khi không phải nhân viên. RLS ở database vẫn là lớp bảo vệ chính. */
async function StaffGate({ children }: { children: React.ReactNode }) {
  await requireStaff()
  return children
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[210px_minmax(0,1fr)]">
      <aside className="bg-ink p-3 text-white print:hidden md:sticky md:top-0 md:h-screen">
        <Link
          href="/admin"
          className="mb-4 hidden px-3 py-2 font-display text-sm uppercase md:block"
        >
          Card Vault · Admin
        </Link>
        <Suspense fallback={<AdminNavLinks pathname={null} />}>
          <AdminNav />
        </Suspense>
        <Link
          href="/"
          className="mt-4 hidden px-3 py-2 text-xs text-white/60 hover:text-white md:block"
        >
          ← Về cửa hàng
        </Link>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
          <StaffGate>{children}</StaffGate>
        </Suspense>
      </main>
    </div>
  )
}
