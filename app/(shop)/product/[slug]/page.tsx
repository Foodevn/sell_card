import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getProduct } from '@/lib/catalog'
import { formatDate } from '@/lib/format'
import { CardArt } from '@/components/catalog/card-art'
import { Breadcrumbs } from '@/components/catalog/listing-layout'
import { ListingTable, LiveProductListings } from '@/components/card-detail/listing-table'
import { DetailSkeleton, SpecSheet } from '@/components/card-detail/spec-sheet'
import { Crosshair } from '@/components/grid/crosshair'
import { SectionHeading, SpecLabel } from '@/components/grid/spec-label'

export async function generateMetadata({
  params,
}: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const p = await getProduct((await params).slug)
  return p ? { title: p.name, description: p.description ?? undefined } : {}
}

async function ProductView({ params }: PageProps<'/product/[slug]'>) {
  const p = await getProduct((await params).slug)
  if (!p) notFound()
  const kindLabel = p.kind === 'sealed' ? 'Nguyên seal' : 'Phụ kiện'
  return (
    <>
      <Breadcrumbs
        items={[
          { href: '/', label: 'Trang chủ' },
          { href: p.kind === 'sealed' ? '/sealed' : '/accessories', label: kindLabel },
          { label: p.name },
        ]}
      />
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div className="mx-auto w-full max-w-[460px]">
          <Crosshair size={20} inset={-10}>
            <CardArt
              src={p.image_url}
              alt={p.name}
              name={p.name}
              meta={p.set?.code ?? kindLabel}
              color={p.game?.color ?? '#111111'}
              ratio="square"
              sizes="(min-width: 768px) 460px, 90vw"
              priority
            />
          </Crosshair>
        </div>
        <div className="min-w-0">
          <SpecLabel parts={[kindLabel, p.game?.name, p.set?.code]} />
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">{p.name}</h1>
          {p.description && <p className="mt-3 text-ink/80">{p.description}</p>}
          <section className="mt-8">
            <SectionHeading index="01" title="Chọn phiên bản" />
            <Suspense fallback={<ListingTable rows={p.listings} showCondition={false} />}>
              <LiveProductListings productId={p.id} />
            </Suspense>
          </section>
          <section className="mt-10">
            <SectionHeading index="02" title="Thông số" />
            <SpecSheet
              rows={[
                ['Loại', kindLabel],
                ['Game', p.game?.name ?? '—'],
                ['Set', p.set ? `${p.set.name} (${p.set.code})` : '—'],
                ['Phát hành', p.set?.release_date ? formatDate(p.set.release_date) : '—'],
              ]}
            />
          </section>
        </div>
      </div>
    </>
  )
}

export default function ProductPage(props: PageProps<'/product/[slug]'>) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <Suspense fallback={<DetailSkeleton />}>
        <ProductView {...props} />
      </Suspense>
    </div>
  )
}
