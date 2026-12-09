import Link from 'next/link'
import { Suspense } from 'react'
import { getGames } from '@/lib/catalog'
import { getCartCount } from '@/lib/cart'
import { getStaffRole, getSessionUser } from '@/lib/auth'
import { SHOP_NAME } from '@/lib/env'
import { GameDot } from '@/components/catalog/badges'
import { SearchBar } from './search-bar'

export function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2"
      aria-label={`${SHOP_NAME} — trang chủ`}
    >
      <span
        aria-hidden
        className="grid size-8 grid-cols-2 grid-rows-2 gap-px border border-ink bg-ink"
      >
        <span className="bg-accent" />
        <span className="bg-bg" />
        <span className="bg-bg" />
        <span className="bg-ink" />
      </span>
      <span className="font-display text-lg uppercase leading-none tracking-tight">
        {SHOP_NAME}
      </span>
    </Link>
  )
}

async function GameNav() {
  const games = await getGames()
  return (
    <nav aria-label="Game" className="no-scrollbar flex gap-1 overflow-x-auto">
      {games.map((g) => (
        <Link
          key={g.slug}
          href={`/${g.slug}`}
          className="inline-flex h-9 shrink-0 items-center gap-2 border border-transparent px-3 text-sm font-medium hover:border-ink"
        >
          <GameDot color={g.color} />
          {g.name}
        </Link>
      ))}
      <span aria-hidden className="mx-1 w-px shrink-0 bg-grid" />
      <Link
        href="/graded"
        className="inline-flex h-9 shrink-0 items-center px-3 text-sm font-medium hover:underline"
      >
        Thẻ đã grade
      </Link>
      <Link
        href="/sealed"
        className="inline-flex h-9 shrink-0 items-center px-3 text-sm font-medium hover:underline"
      >
        Nguyên seal
      </Link>
      <Link
        href="/accessories"
        className="inline-flex h-9 shrink-0 items-center px-3 text-sm font-medium hover:underline"
      >
        Phụ kiện
      </Link>
    </nav>
  )
}

function CartIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="17" cy="20" r="1.4" />
    </svg>
  )
}

/** Phần phụ thuộc phiên (cookie): tài khoản, số món trong giỏ. Stream sau phần tĩnh. */
async function UserActions() {
  const [user, count, staff] = await Promise.all([getSessionUser(), getCartCount(), getStaffRole()])
  const member = user && !user.isAnonymous
  return (
    <>
      {staff && (
        <Link
          href="/admin"
          className="hidden h-11 items-center px-3 font-mono text-xs uppercase hover:underline md:inline-flex"
        >
          Admin
        </Link>
      )}
      <Link
        href={member ? '/account' : '/login'}
        className="hidden h-11 items-center px-3 text-sm font-medium hover:underline md:inline-flex"
      >
        {member ? 'Tài khoản' : 'Đăng nhập'}
      </Link>
      <Link
        href="/cart"
        className="relative inline-flex h-11 items-center gap-2 bg-ink px-3 text-white"
        aria-label={`Giỏ hàng, ${count} món`}
      >
        <CartIcon />
        <span className="hidden text-sm font-semibold sm:inline">Giỏ</span>
        <span className="min-w-5 bg-accent px-1 text-center font-mono text-xs">{count}</span>
      </Link>
      {/* Nút giỏ cố định trên điện thoại. */}
      {count > 0 && (
        <Link
          href="/cart"
          className="fixed bottom-4 right-4 z-40 flex h-14 items-center gap-2 bg-accent px-5 font-semibold text-white shadow-lg md:hidden"
          aria-label={`Giỏ hàng, ${count} món`}
        >
          <CartIcon /> Giỏ · {count}
        </Link>
      )}
    </>
  )
}

function UserActionsFallback() {
  return (
    <Link
      href="/cart"
      className="inline-flex h-11 items-center gap-2 bg-ink px-3 text-white"
      aria-label="Giỏ hàng"
    >
      <CartIcon />
      <span className="hidden text-sm font-semibold sm:inline">Giỏ</span>
    </Link>
  )
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3">
        <Logo />
        <div className="hidden flex-1 md:block">
          <SearchBar />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Suspense fallback={<UserActionsFallback />}>
            <UserActions />
          </Suspense>
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
      </div>
      <div className="mx-auto max-w-[1400px] px-2 pb-2">
        <GameNav />
      </div>
    </header>
  )
}
