import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getGame } from '@/lib/catalog'
import { parseCardFilters } from '@/lib/search-params'
import { CardResults } from '@/components/catalog/card-results'
import { ListingSkeleton } from '@/components/catalog/listing-layout'

export async function generateMetadata({ params }: PageProps<'/[game]'>): Promise<Metadata> {
  const game = await getGame((await params).game)
  return game ? { title: `Thẻ lẻ ${game.name}` } : {}
}

async function Results({ params, searchParams }: PageProps<'/[game]'>) {
  const [{ game: slug }, sp] = await Promise.all([params, searchParams])
  const game = await getGame(slug)
  if (!game) notFound()
  return (
    <CardResults
      crumbs={[{ href: '/', label: 'Trang chủ' }, { label: game.name }]}
      title={`Thẻ lẻ ${game.name}`}
      pathname={`/${game.slug}`}
      sp={sp}
      filters={parseCardFilters(sp, { game: game.slug })}
      setLinksFor={{ game: game.slug }}
    />
  )
}

export default function GamePage(props: PageProps<'/[game]'>) {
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
