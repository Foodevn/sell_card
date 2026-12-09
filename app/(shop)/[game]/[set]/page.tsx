import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getFacets, getGame } from '@/lib/catalog'
import { parseCardFilters } from '@/lib/search-params'
import { CardResults } from '@/components/catalog/card-results'
import { ListingSkeleton } from '@/components/catalog/listing-layout'

async function load(gameSlug: string, setSlug: string) {
  const game = await getGame(gameSlug)
  if (!game) return null
  const facets = await getFacets(game.slug)
  const set = facets.sets.find((s) => s.slug === setSlug)
  return set ? { game, set } : null
}

export async function generateMetadata({ params }: PageProps<'/[game]/[set]'>): Promise<Metadata> {
  const { game, set } = await params
  const data = await load(game, set)
  return data ? { title: `${data.set.code} ${data.set.name} — ${data.game.name}` } : {}
}

async function Results({ params, searchParams }: PageProps<'/[game]/[set]'>) {
  const [{ game: gameSlug, set: setSlug }, sp] = await Promise.all([params, searchParams])
  const data = await load(gameSlug, setSlug)
  if (!data) notFound()
  const { game, set } = data
  return (
    <CardResults
      crumbs={[
        { href: '/', label: 'Trang chủ' },
        { href: `/${game.slug}`, label: game.name },
        { label: set.code },
      ]}
      title={`${set.code} · ${set.name}`}
      subtitle={game.name}
      pathname={`/${game.slug}/${set.slug}`}
      sp={sp}
      filters={parseCardFilters(sp, { game: game.slug, set: set.slug })}
      setLinksFor={{ game: game.slug, currentSet: set.slug }}
    />
  )
}

export default function SetPage(props: PageProps<'/[game]/[set]'>) {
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
