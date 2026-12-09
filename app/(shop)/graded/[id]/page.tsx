import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getGradedItem } from '@/lib/catalog'
import { certLookupUrl, formatVND, LANGUAGE_LABEL } from '@/lib/format'
import { CardArt } from '@/components/catalog/card-art'
import { StockBadge } from '@/components/catalog/badges'
import { Breadcrumbs } from '@/components/catalog/listing-layout'
import { AddToCartButton } from '@/components/cart/add-to-cart'
import { HoloImage } from '@/components/card-detail/holo-image'
import { DetailSkeleton, SpecSheet } from '@/components/card-detail/spec-sheet'
import { Crosshair } from '@/components/grid/crosshair'
import { SpecLabel } from '@/components/grid/spec-label'

export async function generateMetadata({ params }: PageProps<'/graded/[id]'>): Promise<Metadata> {
  const g = await getGradedItem((await params).id)
  return g ? { title: `${g.card.name} ${g.grader} ${Number(g.grade)} #${g.cert_number}` } : {}
}

async function GradedView({ params }: PageProps<'/graded/[id]'>) {
  const g = await getGradedItem((await params).id)
  if (!g) notFound()
  const grade = Number(g.grade)
  const images = [g.front_image_url ?? g.card.image_url, g.back_image_url].filter(
    Boolean,
  ) as string[]

  return (
    <>
      <Breadcrumbs
        items={[
          { href: '/', label: 'Trang chủ' },
          { href: '/graded', label: 'Thẻ đã grade' },
          { label: `#${g.cert_number}` },
        ]}
      />
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div className="mx-auto w-full max-w-[420px]">
          <Crosshair size={20} inset={-10} color="var(--color-accent)">
            <div className="border-2 border-ink bg-white p-2">
              <div className="mb-2 flex items-center justify-between bg-ink px-3 py-2 font-mono text-xs text-white">
                <span>
                  {g.grader} · {g.set.code} {g.card.number}
                </span>
                <span className="text-lg text-accent">{grade}</span>
              </div>
              <HoloImage zoomSrc={images[0]} alt={g.card.name}>
                <CardArt
                  src={images[0]}
                  alt={`${g.card.name} ${g.grader} ${grade}`}
                  name={g.card.name}
                  meta={`${g.set.code} · ${g.card.number}`}
                  color={g.game.color}
                  sizes="(min-width: 768px) 420px, 90vw"
                  priority
                />
              </HoloImage>
            </div>
          </Crosshair>
          {images.length > 1 && (
            <div className="mt-6 grid grid-cols-2 gap-3">
              {images.map((src, i) => (
                <a
                  key={src}
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-grid bg-white p-1"
                >
                  <CardArt
                    src={src}
                    alt={i === 0 ? 'Mặt trước' : 'Mặt sau'}
                    name={g.card.name}
                    sizes="200px"
                  />
                  <span className="mt-1 block text-center font-mono text-[10px] uppercase text-muted">
                    {i === 0 ? 'Mặt trước' : 'Mặt sau'}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <SpecLabel parts={[g.set.code, g.card.number, g.grader, String(grade)]} />
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">{g.card.name}</h1>
          <p className="mt-1 text-muted">
            {g.grader} {grade} · {g.set.name}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-ink py-4">
            <div>
              <div className="text-3xl font-bold">{formatVND(g.price)}</div>
              <StockBadge
                available={g.status === 'sold' ? 0 : 1}
                reserved={g.status === 'reserved'}
              />
            </div>
            <AddToCartButton
              gradedItemId={g.id}
              size="lg"
              disabled={g.status !== 'available'}
              label={g.status === 'sold' ? 'Đã bán' : 'Thêm vào giỏ'}
            />
          </div>
          {g.note && <p className="mt-4 text-sm">{g.note}</p>}
          <div className="mt-8">
            <SpecSheet
              rows={[
                ['Hãng chấm', g.grader],
                ['Điểm', String(grade)],
                [
                  'Số chứng nhận',
                  <a
                    key="cert"
                    href={certLookupUrl(g.grader, g.cert_number)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono underline underline-offset-2"
                  >
                    {g.cert_number} ↗
                  </a>,
                ],
                ['Ngôn ngữ', LANGUAGE_LABEL[g.language]],
                [
                  'Lá bài',
                  <Link
                    key="card"
                    href={`/card/${g.card.slug}`}
                    className="underline underline-offset-2"
                  >
                    {g.card.name} · {g.card.number}
                  </Link>,
                ],
                ['Độ hiếm', g.card.rarity ?? '—'],
              ]}
            />
          </div>
          <p className="mt-4 text-xs text-muted">
            Mỗi thẻ grade là một món duy nhất. Ảnh là ảnh chụp thật của chính thẻ bạn nhận.
          </p>
        </div>
      </div>
    </>
  )
}

export default function GradedDetailPage(props: PageProps<'/graded/[id]'>) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <Suspense fallback={<DetailSkeleton />}>
        <GradedView {...props} />
      </Suspense>
    </div>
  )
}
