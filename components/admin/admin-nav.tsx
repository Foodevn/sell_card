'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/cn'

const NAV = [
  ['/admin', 'Tổng quan'],
  ['/admin/orders', 'Đơn hàng'],
  ['/admin/inventory', 'Tồn kho'],
  ['/admin/catalog', 'Danh mục'],
  ['/admin/graded', 'Thẻ grade'],
  ['/admin/import', 'Nhập CSV'],
  ['/admin/coupons', 'Mã giảm giá'],
  ['/admin/reports', 'Báo cáo'],
  ['/admin/staff', 'Nhân viên'],
  ['/admin/audit', 'Nhật ký'],
] as const

/** Đánh dấu mục đang mở theo URL; phải nằm trong <Suspense> vì URL chỉ có lúc chạy. */
export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />
}

export function AdminNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Quản trị" className="no-scrollbar flex gap-1 overflow-x-auto md:flex-col">
      {NAV.map(([href, label]) => {
        const active =
          pathname !== null && (href === '/admin' ? pathname === href : pathname.startsWith(href))
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'shrink-0 px-3 py-2 text-sm',
              active ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white',
            )}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
