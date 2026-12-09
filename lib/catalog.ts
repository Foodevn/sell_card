import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'
import type {
  CardDetail,
  CardTileData,
  Facets,
  Game,
  GradedDetail,
  GradedTileData,
  Paged,
  ProductDetail,
  ProductTileData,
} from '@/lib/types'

// Dữ liệu danh mục công khai: cache theo tag "catalog", admin sửa hàng thì updateTag('catalog').
// Tồn kho chính xác luôn được kiểm tra lại trong hàm reserve_item khi thêm vào giỏ.
export const CATALOG_TAG = 'catalog'

export type CardFilters = {
  game?: string
  set?: string
  q?: string
  rarities?: string[]
  languages?: string[]
  conditions?: string[]
  finishes?: string[]
  min_price?: number
  max_price?: number
  in_stock?: boolean
  sort?: string
  limit?: number
  offset?: number
}

export async function getGames(): Promise<Game[]> {
  'use cache'
  cacheLife('hours')
  cacheTag(CATALOG_TAG)
  const { data, error } = await createPublicClient()
    .from('games')
    .select('id, slug, name, color')
    .order('sort_order')
  if (error) throw error
  return data
}

export async function getGame(slug: string) {
  const games = await getGames()
  return games.find((g) => g.slug === slug) ?? null
}

export async function browseCards(filters: CardFilters): Promise<Paged<CardTileData>> {
  'use cache'
  cacheLife('minutes')
  cacheTag(CATALOG_TAG)
  const { data, error } = await createPublicClient().rpc('browse_cards', { p: filters })
  if (error) throw error
  return data as unknown as Paged<CardTileData>
}

export async function getFacets(game?: string, set?: string): Promise<Facets> {
  'use cache'
  cacheLife('hours')
  cacheTag(CATALOG_TAG)
  const { data, error } = await createPublicClient().rpc('catalog_facets', {
    p_game: game ?? undefined,
    p_set: set ?? undefined,
  })
  if (error) throw error
  return data as unknown as Facets
}

export type ProductFilters = {
  kind?: 'sealed' | 'accessory'
  game?: string
  q?: string
  languages?: string[]
  min_price?: number
  max_price?: number
  in_stock?: boolean
  sort?: string
  limit?: number
  offset?: number
}

export async function browseProducts(filters: ProductFilters): Promise<Paged<ProductTileData>> {
  'use cache'
  cacheLife('minutes')
  cacheTag(CATALOG_TAG)
  const { data, error } = await createPublicClient().rpc('browse_products', { p: filters })
  if (error) throw error
  return data as unknown as Paged<ProductTileData>
}

export type GradedFilters = {
  game?: string
  graders?: string[]
  min_grade?: number
  q?: string
  sort?: string
  limit?: number
  offset?: number
}

export async function browseGraded(filters: GradedFilters): Promise<Paged<GradedTileData>> {
  'use cache'
  cacheLife('minutes')
  cacheTag(CATALOG_TAG)
  const { data, error } = await createPublicClient().rpc('browse_graded', { p: filters })
  if (error) throw error
  return data as unknown as Paged<GradedTileData>
}

export async function getCard(slug: string): Promise<CardDetail | null> {
  'use cache'
  cacheLife('minutes')
  cacheTag(CATALOG_TAG, `card:${slug}`)
  const { data, error } = await createPublicClient().rpc('get_card', { p_slug: slug })
  if (error) throw error
  return (data as unknown as CardDetail) ?? null
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  'use cache'
  cacheLife('minutes')
  cacheTag(CATALOG_TAG, `product:${slug}`)
  const { data, error } = await createPublicClient().rpc('get_product', { p_slug: slug })
  if (error) throw error
  return (data as unknown as ProductDetail) ?? null
}

export async function getGradedItem(id: string): Promise<GradedDetail | null> {
  'use cache'
  cacheLife('minutes')
  cacheTag(CATALOG_TAG, `graded:${id}`)
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const { data, error } = await createPublicClient().rpc('get_graded_item', { p_id: id })
  if (error) throw error
  return (data as unknown as GradedDetail) ?? null
}
