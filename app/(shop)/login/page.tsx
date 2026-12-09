import type { Metadata } from 'next'
import { Suspense } from 'react'
import { paramOne } from '@/lib/search-params'
import { LoginForms } from '@/components/layout/login-forms'
import { Alert } from '@/components/ui/alert'

export const metadata: Metadata = { title: 'Đăng nhập', robots: { index: false } }

async function Forms({ searchParams }: PageProps<'/login'>) {
  const sp = await searchParams
  const raw = paramOne(sp.next) ?? '/account'
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/account'
  return (
    <>
      {sp.error && (
        <Alert tone="error" className="mb-4">
          Đăng nhập không thành công, vui lòng thử lại.
        </Alert>
      )}
      <LoginForms
        next={next}
        googleEnabled={process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === 'true'}
      />
    </>
  )
}

export default function LoginPage(props: PageProps<'/login'>) {
  return (
    <div className="bg-grid min-h-full" data-grid="light">
      <div className="mx-auto max-w-md px-4 py-12">
        <p className="font-display text-sm uppercase text-muted">Account</p>
        <h1 className="mb-6 mt-1 text-2xl font-bold">Đăng nhập để theo dõi đơn hàng</h1>
        <Suspense fallback={<div className="h-80 animate-pulse bg-paper" />}>
          <Forms {...props} />
        </Suspense>
        <p className="mt-4 text-xs text-muted">
          Không cần tài khoản vẫn mua được hàng. Đăng nhập trong lúc có hàng trong giỏ thì giỏ được
          giữ nguyên.
        </p>
      </div>
    </div>
  )
}
