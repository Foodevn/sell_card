import type { CardFilters, GradedFilters, ProductFilters } from '@/lib/catalog'

export type SearchParams = Record<string, string | string[] | undefined>

export const PAGE_SIZE = 24

const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : []).filter((x) => x.length > 0 && x.length < 64)

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.slice(0, 100) || undefined

const int = (v: string | string[] | undefined) => {
  const n = Number(one(v))
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined
}

export function pageOf(sp: SearchParams) {
  return Math.max(1, int(sp.page) ?? 1)
}

export function parseCardFilters(
  sp: SearchParams,
  scope: { game?: string; set?: string } = {},
): CardFilters {
  const page = pageOf(sp)
  return {
    game: scope.game ?? one(sp.game),
    set: scope.set,
    q: one(sp.q),
    rarities: list(sp.rarity),
    languages: list(sp.lang),
    conditions: list(sp.cond),
    finishes: list(sp.finish),
    min_price: int(sp.min),
    max_price: int(sp.max),
    in_stock: one(sp.stock) === '1',
    sort: one(sp.sort),
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  }
}

export function parseProductFilters(
  sp: SearchParams,
  kind?: 'sealed' | 'accessory',
): ProductFilters {
  const page = pageOf(sp)
  return {
    kind,
    game: one(sp.game),
    q: one(sp.q),
    languages: list(sp.lang),
    min_price: int(sp.min),
    max_price: int(sp.max),
    in_stock: one(sp.stock) === '1',
    sort: one(sp.sort),
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  }
}

export function parseGradedFilters(sp: SearchParams): GradedFilters {
  const page = pageOf(sp)
  return {
    game: one(sp.game),
    graders: list(sp.grader),
    min_grade: int(sp.grade),
    q: one(sp.q),
    sort: one(sp.sort),
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  }
}

/** Tạo link giữ nguyên bộ lọc hiện tại và đổi một số tham số. Đổi bộ lọc thì về trang 1. */
export function hrefWith(
  pathname: string,
  sp: SearchParams,
  changes: Record<string, string | string[] | null>,
) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(sp)) {
    if (key in changes || key === 'page') continue
    for (const v of list(value)) params.append(key, v)
  }
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) continue
    for (const v of Array.isArray(value) ? value : [value]) params.append(key, v)
  }
  if ('page' in changes && changes.page) params.set('page', String(changes.page))
  const qs = params.toString()
  return qs ? `${pathname}?${qs}` : pathname
}

/** Bật/tắt một giá trị trong tham số nhiều giá trị (vd. cond=NM&cond=LP). */
export function toggleHref(pathname: string, sp: SearchParams, key: string, value: string) {
  const current = list(sp[key])
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
  return hrefWith(pathname, sp, { [key]: next.length ? next : null })
}

export function isActive(sp: SearchParams, key: string, value: string) {
  return list(sp[key]).includes(value)
}

export function activeCount(sp: SearchParams, keys: string[]) {
  return keys.reduce((n, k) => n + list(sp[k]).length, 0)
}

export { list as paramList, one as paramOne }
