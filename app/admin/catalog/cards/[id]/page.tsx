import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { catalogOptions } from '@/lib/admin/options'
import { createClient } from '@/lib/supabase/server'
import { AddListingForm, CardForm } from '@/components/admin/catalog-forms'
import { ListingsEditor } from '@/components/admin/listings-editor'
import { PageTitle } from '@/components/admin/ui'
import { CardArt } from '@/components/catalog/card-art'

export const metadata: Metadata = { title: 'Lá bài' }

async function CardEditor({ params }: Pick<PageProps<'/admin/catalog/cards/[id]'>, 'params'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const supabase = await createClient()
  const [{ data: card }, opts] = await Promise.all([
    supabase
      .from('cards')
      .select(
        'id, set_id, number, name, rarity, image_url, slug, sets(code, name), listings(id, price, compare_at_price, stock, reserved, status, max_per_customer, condition, language, finish, first_edition, sku)',
      )
      .eq('id', id)
      .maybeSingle(),
    catalogOptions(),
  ])
  if (!card) notFound()
  return (
    <>
      <PageTitle title={card.name}>
        <Link href={`/card/${card.slug}`} className="text-sm underline" target="_blank">
          Xem trên cửa hàng ↗
        </Link>
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <div className="max-w-[200px]">
          <CardArt
            src={card.image_url}
            alt={card.name}
            name={card.name}
            meta={card.sets?.code}
            sizes="200px"
          />
        </div>
        <div className="space-y-8">
          <section className="border border-ink bg-white p-4">
            <CardForm sets={opts.sets} card={card} />
          </section>
          <section>
            <h2 className="mb-2 font-semibold">Phiên bản đang bán</h2>
            <ListingsEditor listings={card.listings} />
          </section>
          <section className="border border-ink bg-white p-4">
            <h2 className="mb-3 font-semibold">Thêm phiên bản (tình trạng × ngôn ngữ × finish)</h2>
            <AddListingForm target={{ cardId: card.id }} kind="card" />
          </section>
        </div>
      </div>
    </>
  )
}

export default function AdminCardPage({ params }: PageProps<'/admin/catalog/cards/[id]'>) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
      <CardEditor params={params} />
    </Suspense>
  )
}
