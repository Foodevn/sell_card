import { browseCards, getFacets, type CardFilters } from '@/lib/catalog'
import { hrefWith, pageOf, type SearchParams } from '@/lib/search-params'
import { CardFilterPanel } from './filters'
import { ListingLayout, type Crumb } from './listing-layout'
import { EmptyState, Pagination } from './sort-and-paging'
import { CardTile, TileGrid } from './tiles'

const CARD_FILTER_KEYS = ['cond', 'lang', 'finish', 'rarity', 'stock', 'min', 'max']

/** Danh sách thẻ lẻ có bộ lọc: dùng cho trang game, set và tìm kiếm. */
export async function CardResults({
  crumbs,
  title,
  subtitle,
  pathname,
  sp,
  filters,
  setLinksFor,
  withRelevance,
}: {
  crumbs: Crumb[]
  title: string
  subtitle?: React.ReactNode
  pathname: string
  sp: SearchParams
  filters: CardFilters
  /** Hiện danh sách set để chuyển nhanh (trang game). */
  setLinksFor?: { game: string; currentSet?: string }
  withRelevance?: boolean
}) {
  const [result, facets] = await Promise.all([
    browseCards(filters),
    getFacets(filters.game, filters.set),
  ])
  const setFacets = setLinksFor ? await getFacets(setLinksFor.game) : null
  const setLinks = setFacets?.sets.map((s) => ({
    href: hrefWith(`/${setLinksFor!.game}/${s.slug}`, sp, {}),
    label: s.code,
    active: s.slug === setLinksFor!.currentSet,
  }))

  return (
    <ListingLayout
      crumbs={crumbs}
      title={title}
      subtitle={subtitle}
      total={result.total}
      pathname={pathname}
      sp={sp}
      filterKeys={CARD_FILTER_KEYS}
      withRelevance={withRelevance}
      filters={<CardFilterPanel pathname={pathname} sp={sp} facets={facets} setLinks={setLinks} />}
    >
      {result.items.length === 0 ? (
        <EmptyState title="Không tìm thấy thẻ phù hợp">
          Thử bỏ bớt bộ lọc hoặc tìm bằng tên tiếng Anh của lá bài.
        </EmptyState>
      ) : (
        <TileGrid>
          {result.items.map((c, i) => (
            <CardTile key={c.id} card={c} priority={i < 4} />
          ))}
        </TileGrid>
      )}
      <Pagination pathname={pathname} sp={sp} total={result.total} page={pageOf(sp)} />
    </ListingLayout>
  )
}
