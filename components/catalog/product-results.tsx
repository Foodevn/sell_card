import { browseProducts, getGames } from '@/lib/catalog'
import { pageOf, parseProductFilters, type SearchParams } from '@/lib/search-params'
import { ProductFilterPanel } from './filters'
import { ListingLayout } from './listing-layout'
import { EmptyState, Pagination } from './sort-and-paging'
import { ProductTile } from './tiles'

export async function ProductResults({
  kind,
  title,
  subtitle,
  pathname,
  sp,
}: {
  kind: 'sealed' | 'accessory'
  title: string
  subtitle?: string
  pathname: string
  sp: SearchParams
}) {
  const [result, games] = await Promise.all([
    browseProducts(parseProductFilters(sp, kind)),
    getGames(),
  ])
  return (
    <ListingLayout
      crumbs={[{ href: '/', label: 'Trang chủ' }, { label: title }]}
      title={title}
      subtitle={subtitle}
      total={result.total}
      pathname={pathname}
      sp={sp}
      filterKeys={['game', 'lang', 'stock', 'min', 'max']}
      filters={
        <ProductFilterPanel
          pathname={pathname}
          sp={sp}
          games={kind === 'sealed' ? games : undefined}
        />
      }
    >
      {result.items.length === 0 ? (
        <EmptyState title="Chưa có sản phẩm phù hợp" />
      ) : (
        <div className="grid-cells grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
          {result.items.map((p, i) => (
            <ProductTile key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      )}
      <Pagination pathname={pathname} sp={sp} total={result.total} page={pageOf(sp)} />
    </ListingLayout>
  )
}
