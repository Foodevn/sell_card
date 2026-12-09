import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ListingSkeleton } from '@/components/catalog/listing-layout'
import { ProductResults } from '@/components/catalog/product-results'

export const metadata: Metadata = { title: 'Phụ kiện: sleeve, binder, toploader, playmat' }

async function Results({ searchParams }: PageProps<'/accessories'>) {
  return (
    <ProductResults
      kind="accessory"
      title="Phụ kiện"
      subtitle="Sleeve, toploader, binder, playmat để bảo quản và chơi thẻ."
      pathname="/accessories"
      sp={await searchParams}
    />
  )
}

export default function AccessoriesPage(props: PageProps<'/accessories'>) {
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
