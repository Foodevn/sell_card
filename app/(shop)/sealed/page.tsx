import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ListingSkeleton } from '@/components/catalog/listing-layout'
import { ProductResults } from '@/components/catalog/product-results'

export const metadata: Metadata = { title: 'Hàng nguyên seal: booster box, ETB, pack' }

async function Results({ searchParams }: PageProps<'/sealed'>) {
  return (
    <ProductResults
      kind="sealed"
      title="Hàng nguyên seal"
      subtitle="Booster box, Elite Trainer Box, booster bundle và pack lẻ. Hàng chính hãng còn nguyên seal."
      pathname="/sealed"
      sp={await searchParams}
    />
  )
}

export default function SealedPage(props: PageProps<'/sealed'>) {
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
