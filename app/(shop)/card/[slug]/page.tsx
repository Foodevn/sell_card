import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getCard } from '@/lib/catalog'
import { SITE_URL } from '@/lib/env'
import { formatDate, formatVND } from '@/lib/format'
import { CardArt } from '@/components/catalog/card-art'
import { Breadcrumbs } from '@/components/catalog/listing-layout'
import { HoloImage } from '@/components/card-detail/holo-image'
import { ListingTable, LiveCardListings } from '@/components/card-detail/listing-table'
import { DetailSkeleton, SpecSheet } from '@/components/card-detail/spec-sheet'
import { Crosshair } from '@/components/grid/crosshair'
import { SectionHeading, SpecLabel } from '@/components/grid/spec-label'
import { GameDot } from '@/components/catalog/badges'

export async function generateMetadata({ params }: PageProps<'/card/[slug]'>): Promise<Metadata> {
  const card = await getCard((await params).slug)
  if (!card) return {}
  return {
    title: `${card.name} ${card.set.code} ${card.number}`,
    description: `${card.name} (${card.set.name}, ${card.number}, ${card.rarity ?? ''}). Giá theo từng tình trạng NM, LP, MP.`,
    openGraph: card.image_url ? { images: [card.image_url] } : undefined,
  }
}

async function CardView({ params }: PageProps<'/card/[slug]'>) {
  const card = await getCard((await params).slug)
  if (!card) notFound()

  const minPrice = card.listings.length ? Math.min(...card.listings.map((l) => l.price)) : null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${card.name} ${card.set.code} ${card.number}`,
    sku: card.slug,
    image: card.image_url ?? undefined,
    brand: card.game.name,
    url: `${SITE_URL}/card/${card.slug}`,
    offers: minPrice
      ? {
          '@type': 'AggregateOffer',
          priceCurrency: 'VND',
          lowPrice: minPrice,
          offerCount: card.listings.length,
          availability: card.listings.some((l) => l.available > 0)
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        }
      : undefined,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Breadcrumbs
        items={[
          { href: '/', label: 'Trang chủ' },
          { href: `/${card.game.slug}`, label: card.game.name },
          { href: `/${card.game.slug}/${card.set.slug}`, label: card.set.code },
          { label: card.number },
        ]}
      />
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div className="mx-auto w-full max-w-[420px] md:sticky md:top-28 md:self-start">
          <Crosshair size={20} inset={-10}>
            <HoloImage zoomSrc={card.image_url} alt={card.name}>
              <CardArt
                src={card.image_url}
                alt={`${card.name} ${card.set.code} ${card.number}`}
                name={card.name}
                meta={`${card.set.code} · ${card.number}`}
                color={card.game.color}
                sizes="(min-width: 768px) 420px, 90vw"
                priority
              />
            </HoloImage>
          </Crosshair>
          {card.image_url && (
            <p className="mt-3 text-center text-xs text-muted">Bấm vào ảnh để phóng to</p>
          )}
        </div>

        <div className="min-w-0">
          <span className="flex items-center gap-2">
            <GameDot color={card.game.color} />
            <SpecLabel parts={[card.set.code, card.number, card.rarity]} />
          </span>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">{card.name}</h1>
          {minPrice !== null && (
            <p className="mt-2 text-sm text-muted">
              Giá từ <span className="text-xl font-bold text-ink">{formatVND(minPrice)}</span>
            </p>
          )}

          <section className="mt-8">
            <SectionHeading index="01" title="Chọn phiên bản" />
            <Suspense fallback={<ListingTable rows={card.listings} />}>
              <LiveCardListings cardId={card.id} />
            </Suspense>
            <p className="mt-3 text-xs text-muted">
              Thêm vào giỏ là hàng được giữ cho bạn trong 15 phút. NM: gần như mới · LP: trầy nhẹ ·
              MP: trầy vừa · HP: trầy nhiều · DMG: hư hại.
            </p>
          </section>

          {card.graded.length > 0 && (
            <section className="mt-10">
              <SectionHeading index="02" title="Bản đã chấm điểm" />
              <ul className="divide-y divide-grid border-y border-ink">
                {card.graded.map((g) => (
                  <li key={g.id}>
                    <Link
                      href={`/graded/${g.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-paper"
                    >
                      <span className="flex items-center gap-2">
                        <span className="bg-ink px-2 py-1 font-mono text-xs text-white">
                          {g.grader} <span className="text-accent">{Number(g.grade)}</span>
                        </span>
                        <span className="font-mono text-xs text-muted">#{g.cert_number}</span>
                      </span>
                      <span className="font-bold">{formatVND(g.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10">
            <SectionHeading index={card.graded.length ? '03' : '02'} title="Thông số" />
            <SpecSheet
              rows={[
                ['Game', card.game.name],
                ['Set', `${card.set.name} (${card.set.code})`],
                ['Số thứ tự', card.number],
                ['Độ hiếm', card.rarity ?? '—'],
                ['Phát hành', card.set.release_date ? formatDate(card.set.release_date) : '—'],
              ]}
            />
          </section>

          {card.other_printings.length > 0 && (
            <section className="mt-10">
              <SectionHeading index="04" title="Phiên bản khác của lá này" />
              <ul className="grid grid-cols-1 gap-px border border-grid bg-grid sm:grid-cols-2">
                {card.other_printings.map((o) => (
                  <li key={o.slug} className="bg-bg">
                    <Link
                      href={`/card/${o.slug}`}
                      className="flex items-center justify-between gap-3 p-3 hover:bg-paper"
                    >
                      <span className="text-sm font-medium">{o.name}</span>
                      <SpecLabel parts={[o.set_code, o.number, o.rarity]} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  )
}

export default function CardPage(props: PageProps<'/card/[slug]'>) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <Suspense fallback={<DetailSkeleton />}>
        <CardView {...props} />
      </Suspense>
    </div>
  )
}
