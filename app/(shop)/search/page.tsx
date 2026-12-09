import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { browseProducts } from '@/lib/catalog'
import { paramOne, parseCardFilters } from '@/lib/search-params'
import { CardResults } from '@/components/catalog/card-results'
import { ListingSkeleton } from '@/components/catalog/listing-layout'
import { ProductTile } from '@/components/catalog/tiles'

export const metadata: Metadata = { title: 'Tìm kiếm' }

async function Results({ searchParams }: PageProps<'/search'>) {
  const sp = await searchParams
  const q = paramOne(sp.q)?.trim()
  const products = q ? await browseProducts({ q, limit: 4 }) : null
  return (
    <>
      <CardResults
        crumbs={[{ href: '/', label: 'Trang chủ' }, { label: 'Tìm kiếm' }]}
        title={q ? `Kết quả cho “${q}”` : 'Tất cả thẻ lẻ'}
        pathname="/search"
        sp={sp}
        filters={parseCardFilters(sp)}
        withRelevance={Boolean(q)}
      />
      {products && products.items.length > 0 && (
        <section className="mt-12">
          <div className="mb-3 flex items-end justify-between border-b border-ink pb-2">
            <h2 className="text-lg font-bold">Hàng nguyên seal và phụ kiện</h2>
            <Link
              href={`/sealed?q=${encodeURIComponent(q!)}`}
              className="text-sm underline underline-offset-2"
            >
              Xem thêm
            </Link>
          </div>
          <div className="grid-cells grid-cols-2 md:grid-cols-4">
            {products.items.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

export default function SearchPage(props: PageProps<'/search'>) {
  return (
    <div className="bg-grid min-h-full" data-grid="light">
      <div className="mx-auto max-w-[1400px] px-4 py-6">
        <Suspense fallback={<ListingSkeleton />}>
          <Results {...props} />
        </Suspense>
      </div>
    </div>
  )
}
