import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { safeSearch } from '@/lib/admin/queries'
import { FINISH_SHORT } from '@/lib/format'
import { paramOne } from '@/lib/search-params'
import { createClient } from '@/lib/supabase/server'
import { ListingEditCells } from '@/components/admin/listing-row'
import { Empty, PageTitle, Pager, Table, Tabs } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/field'

export const metadata: Metadata = { title: 'Tồn kho' }

const PAGE = 50

async function Inventory({ searchParams }: Pick<PageProps<'/admin/inventory'>, 'searchParams'>) {
  const sp = await searchParams
  const kind = paramOne(sp.kind) === 'product' ? 'product' : 'card'
  const q = safeSearch(paramOne(sp.q))
  const game = paramOne(sp.game) ?? ''
  const status = paramOne(sp.status) ?? ''
  const low = paramOne(sp.low) === '1'
  const page = Math.max(1, Number(paramOne(sp.page)) || 1)

  const supabase = await createClient()
  const { data: games } = await supabase.from('games').select('id, slug, name').order('sort_order')
  const gameId = games?.find((g) => g.slug === game)?.id

  const base =
    'id, price, compare_at_price, stock, reserved, status, max_per_customer, condition, language, finish, first_edition, sku'
  let query =
    kind === 'card'
      ? supabase
          .from('listings')
          .select(`${base}, cards!inner(id, name, number, game_id, sets(code))`)
      : supabase.from('listings').select(`${base}, products!inner(id, name, kind, game_id)`)
  if (q)
    query =
      kind === 'card'
        ? query.or(`name.ilike.*${q}*,number.ilike.*${q}*`, { referencedTable: 'cards' })
        : query.ilike('products.name', `%${q}%`)
  if (gameId) query = query.eq(kind === 'card' ? 'cards.game_id' : 'products.game_id', gameId)
  if (status === 'draft' || status === 'active' || status === 'archived')
    query = query.eq('status', status)
  if (low) query = query.lte('stock', 2)
  const { data, error } = await query
    .order('updated_at', { ascending: false })
    .range((page - 1) * PAGE, page * PAGE)
  if (error) throw error
  const rows = data.slice(0, PAGE)

  const href = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams()
    Object.entries({ kind, q, game, status, low: low ? '1' : '', ...p }).forEach(
      ([k, v]) => v && u.set(k, String(v)),
    )
    return `/admin/inventory?${u}`
  }

  return (
    <>
      <Tabs
        items={[
          {
            href: href({ kind: 'card', page: undefined }),
            label: 'Thẻ lẻ',
            active: kind === 'card',
          },
          {
            href: href({ kind: 'product', page: undefined }),
            label: 'Seal & phụ kiện',
            active: kind === 'product',
          },
        ]}
      />
      <form className="mb-4 flex flex-wrap items-center gap-2">
        <input type="hidden" name="kind" value={kind} />
        <Input name="q" defaultValue={q} placeholder="Tên hoặc số thẻ" className="max-w-60" />
        <Select name="game" defaultValue={game} className="max-w-48">
          <option value="">Mọi game</option>
          {games?.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.name}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={status} className="max-w-40">
          <option value="">Mọi trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="draft">Nháp</option>
          <option value="archived">Ngừng bán</option>
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="low" value="1" defaultChecked={low} /> Sắp hết (≤ 2)
        </label>
        <Button variant="dark">Lọc</Button>
      </form>
      {rows.length === 0 ? (
        <Empty>Không có phiên bản nào khớp bộ lọc.</Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Phiên bản</th>
              <th>Giá (₫)</th>
              <th>Giá gốc</th>
              <th>Tồn</th>
              <th title="Đang trong giỏ khách">Giữ</th>
              <th title="Tối đa mỗi khách">Max</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => {
              const card =
                'cards' in l
                  ? (l.cards as {
                      id: string
                      name: string
                      number: string
                      sets: { code: string } | null
                    })
                  : null
              const product =
                'products' in l ? (l.products as { id: string; name: string; kind: string }) : null
              return (
                <tr key={l.id}>
                  <td className="min-w-48">
                    <Link
                      href={
                        card
                          ? `/admin/catalog/cards/${card.id}`
                          : `/admin/catalog/products/${product!.id}`
                      }
                      className="font-medium hover:underline"
                    >
                      {card?.name ?? product?.name}
                    </Link>
                    {card && (
                      <div className="font-mono text-[11px] text-muted">
                        {card.sets?.code} · {card.number}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">
                    {[
                      l.condition,
                      l.language,
                      l.finish && l.finish !== 'normal' && FINISH_SHORT[l.finish],
                      l.first_edition && '1st',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    {l.sku && <div className="text-muted">{l.sku}</div>}
                  </td>
                  <ListingEditCells listing={l} formId={`l-${l.id}`} />
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}
      <Pager page={page} hasNext={data.length > PAGE} href={(p) => href({ page: p })} />
    </>
  )
}

export default function InventoryPage({ searchParams }: PageProps<'/admin/inventory'>) {
  return (
    <>
      <PageTitle title="Tồn kho">
        <Link href="/admin/import" className="text-sm underline">
          Nhập hàng loạt bằng CSV
        </Link>
      </PageTitle>
      <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
        <Inventory searchParams={searchParams} />
      </Suspense>
    </>
  )
}
