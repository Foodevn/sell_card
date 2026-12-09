import type { Metadata } from 'next'
import { Suspense } from 'react'
import { browseGraded, getGames } from '@/lib/catalog'
import { pageOf, parseGradedFilters } from '@/lib/search-params'
import { GradedFilterPanel } from '@/components/catalog/filters'
import { ListingLayout, ListingSkeleton } from '@/components/catalog/listing-layout'
import { EmptyState, Pagination } from '@/components/catalog/sort-and-paging'
import { GradedTile } from '@/components/catalog/tiles'

export const metadata: Metadata = { title: 'Thẻ đã chấm điểm PSA, BGS, CGC' }

const SORTS = [
  ['newest', 'Mới nhất'],
  ['grade_desc', 'Điểm cao nhất'],
  ['price_asc', 'Giá tăng dần'],
  ['price_desc', 'Giá giảm dần'],
] as const

async function Results({ searchParams }: PageProps<'/graded'>) {
  const sp = await searchParams
  const [result, games] = await Promise.all([browseGraded(parseGradedFilters(sp)), getGames()])
  return (
    <ListingLayout
      crumbs={[{ href: '/', label: 'Trang chủ' }, { label: 'Thẻ đã grade' }]}
      title="Thẻ đã chấm điểm"
      subtitle="Mỗi thẻ là một món duy nhất, có số chứng nhận tra cứu được và ảnh chụp thật hai mặt."
      total={result.total}
      pathname="/graded"
      sp={sp}
      filterKeys={['game', 'grader', 'grade']}
      sortOptions={SORTS}
      filters={<GradedFilterPanel pathname="/graded" sp={sp} games={games} />}
    >
      {result.items.length === 0 ? (
        <EmptyState title="Chưa có thẻ grade phù hợp" />
      ) : (
        <div className="grid-cells grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {result.items.map((g, i) => (
            <GradedTile key={g.id} item={g} priority={i < 4} />
          ))}
        </div>
      )}
      <Pagination pathname="/graded" sp={sp} total={result.total} page={pageOf(sp)} />
    </ListingLayout>
  )
}

export default function GradedPage(props: PageProps<'/graded'>) {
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
