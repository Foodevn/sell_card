import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { getMember } from '@/lib/auth'
import { getMyOrders } from '@/lib/orders'
import { createClient } from '@/lib/supabase/server'
import { ProfileForm } from '@/components/account/account-forms'
import { OrderList } from '@/components/account/order-list'
import { SectionHeading } from '@/components/grid/spec-label'

export const metadata: Metadata = { title: 'Tài khoản', robots: { index: false } }

async function Overview() {
  const supabase = await createClient()
  const user = await getMember(supabase)
  if (!user) return null
  const [{ data: profile }, orders] = await Promise.all([
    supabase.from('profiles').select('full_name, phone').eq('id', user.id).maybeSingle(),
    getMyOrders(5),
  ])
  return (
    <div className="space-y-10">
      <section>
        <h1 className="mb-4 text-2xl font-bold">
          Xin chào{profile?.full_name ? `, ${profile.full_name}` : ''}
        </h1>
        <div className="border border-ink bg-white p-5">
          <ProfileForm
            fullName={profile?.full_name ?? ''}
            phone={profile?.phone ?? ''}
            email={user.email}
          />
        </div>
      </section>
      <section>
        <SectionHeading
          index="01"
          title="Đơn gần đây"
          action={
            <Link href="/account/orders" className="text-sm underline">
              Tất cả đơn
            </Link>
          }
        />
        <OrderList orders={orders} />
      </section>
    </div>
  )
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
      <Overview />
    </Suspense>
  )
}
