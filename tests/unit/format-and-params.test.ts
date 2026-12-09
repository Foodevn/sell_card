import { describe, expect, it } from 'vitest'
import { formatDate, formatVND, specLabel } from '@/lib/format'
import { activeCount, hrefWith, parseCardFilters, toggleHref } from '@/lib/search-params'

describe('formatVND', () => {
  it('dấu chấm phân cách nghìn, ký hiệu ₫', () => {
    expect(formatVND(3_450_000)).toBe('3.450.000₫')
    expect(formatVND(0)).toBe('0₫')
    expect(formatVND(null)).toBe('—')
  })
})

describe('formatDate', () => {
  it('hiển thị theo giờ Việt Nam', () => {
    expect(formatDate('2026-12-09T17:30:00Z')).toBe('10/12/2026')
  })
})

describe('specLabel', () => {
  it('bỏ phần rỗng', () =>
    expect(specLabel(['SV08', null, '238/191', false, 'NM'])).toBe('SV08 · 238/191 · NM'))
})

describe('parseCardFilters', () => {
  it('đọc bộ lọc nhiều giá trị, phân trang và bỏ giá trị không hợp lệ', () => {
    const f = parseCardFilters(
      { cond: ['NM', 'LP'], lang: 'JP', min: '-5', max: '500000', stock: '1', page: '3' },
      { game: 'pokemon' },
    )
    expect(f).toMatchObject({
      game: 'pokemon',
      conditions: ['NM', 'LP'],
      languages: ['JP'],
      min_price: undefined,
      max_price: 500000,
      in_stock: true,
      offset: 48,
      limit: 24,
    })
  })
})

describe('hrefWith / toggleHref', () => {
  const sp = { cond: ['NM'], q: 'pikachu', page: '4' }

  it('đổi bộ lọc thì về trang 1, giữ tham số khác', () => {
    expect(hrefWith('/pokemon', sp, { sort: 'price_asc' })).toBe(
      '/pokemon?cond=NM&q=pikachu&sort=price_asc',
    )
  })

  it('bật và tắt một giá trị', () => {
    expect(toggleHref('/pokemon', sp, 'cond', 'LP')).toBe('/pokemon?q=pikachu&cond=NM&cond=LP')
    expect(toggleHref('/pokemon', sp, 'cond', 'NM')).toBe('/pokemon?q=pikachu')
  })

  it('đếm số bộ lọc đang bật', () =>
    expect(activeCount({ cond: ['NM', 'LP'], lang: 'JP' }, ['cond', 'lang', 'finish'])).toBe(3))
})
