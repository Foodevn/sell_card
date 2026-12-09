import Link from 'next/link'
import { signOut } from '@/lib/actions/auth'

const NAV = [
  ['/account', 'Tổng quan'],
  ['/account/orders', 'Đơn hàng'],
  ['/account/addresses', 'Sổ địa chỉ'],
] as const

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="Tài khoản" className="flex gap-1 overflow-x-auto md:flex-col no-scrollbar">
        <p className="mb-2 hidden font-display text-sm uppercase text-muted md:block">Account</p>
        {NAV.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="shrink-0 border border-transparent px-3 py-2 text-sm hover:border-ink"
          >
            {label}
          </Link>
        ))}
        <form action={signOut} className="shrink-0">
          <button className="px-3 py-2 text-left text-sm text-danger hover:underline">
            Đăng xuất
          </button>
        </form>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
