import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ghnConfigured } from '@/lib/shipping/ghn'
import { createClient } from '@/lib/supabase/server'
import { AddressCard, NewAddress } from '@/components/account/account-forms'

export const metadata: Metadata = { title: 'Sổ địa chỉ', robots: { index: false } }

async function Addresses() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('addresses')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false })
  const ghn = ghnConfigured()
  return (
    <div className="space-y-4">
      <ul className="grid gap-3 md:grid-cols-2">
        {(data ?? []).map((a) => (
          <AddressCard key={a.id} ghn={ghn} address={a} />
        ))}
      </ul>
      <NewAddress ghn={ghn} />
    </div>
  )
}

export default function AddressesPage() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Sổ địa chỉ</h1>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <Addresses />
      </Suspense>
    </>
  )
}
