import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { catalogOptions } from '@/lib/admin/options'
import { safeSearch } from '@/lib/admin/queries'
import { formatDate } from '@/lib/format'
import { paramOne } from '@/lib/search-params'
import { createClient } from '@/lib/supabase/server'
import { CardForm, PokemonImportForm, ProductForm, SetForm } from '@/components/admin/catalog-forms'
import { Empty, PageTitle, Pager, Table, Tabs } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'

export const metadata: Metadata = { title: 'Danh mục' }

const PAGE = 50

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="mb-6 border border-ink bg-white">
      <summary className="cursor-pointer px-4 py-3 font-semibold">{title}</summary>
      <div className="border-t border-grid p-4">{children}</div>
    </details>
  )
}

async function Cards({ q, page }: { q: string; page: number }) {
  const supabase = await createClient()
  let query = supabase
    .from('cards')
    .select('id, name, number, rarity, image_url, sets(code), games(name), listings(stock)')
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE, page * PAGE)
  if (q) query = query.or(`name.ilike.*${q}*,number.ilike.*${q}*`)
  const [{ data, error }, opts] = await Promise.all([query, catalogOptions()])
  if (error) throw error
  return (
    <>
      <Section title="+ Thêm lá bài">
        <CardForm sets={opts.sets} />
      </Section>
      <form className="mb-4 flex max-w-md gap-2">
        <input type="hidden" name="tab" value="cards" />
        <Input name="q" defaultValue={q} placeholder="Tên hoặc số thẻ" />
        <Button variant="dark">Tìm</Button>
      </form>
      {data.length === 0 ? (
        <Empty>Không có lá bài nào.</Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Lá bài</th>
              <th>Set</th>
              <th>Game</th>
              <th>Độ hiếm</th>
              <th className="text-right">Phiên bản</th>
              <th className="text-right">Tổng tồn</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, PAGE).map((c) => (
              <tr key={c.id}>
                <td>
                  <Link
                    href={`/admin/catalog/cards/${c.id}`}
                    className="font-medium hover:underline"
                  >
                    {c.name}
                  </Link>
                  {!c.image_url && <span className="ml-2 text-xs text-danger">thiếu ảnh</span>}
                </td>
                <td className="font-mono text-xs">
                  {c.sets?.code} · {c.number}
                </td>
                <td className="text-xs">{c.games?.name}</td>
                <td className="text-xs">{c.rarity ?? '—'}</td>
                <td className="text-right font-mono">{c.listings.length}</td>
                <td className="text-right font-mono">
                  {c.listings.reduce((n, l) => n + l.stock, 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <Pager
        page={page}
        hasNext={data.length > PAGE}
        href={(p) => `/admin/catalog?tab=cards&q=${encodeURIComponent(q)}&page=${p}`}
      />
    </>
  )
}

async function Products() {
  const supabase = await createClient()
  const [{ data, error }, opts] = await Promise.all([
    supabase
      .from('products')
      .select('id, name, kind, games(name), listings(stock, price)')
      .order('created_at', { ascending: false }),
    catalogOptions(),
  ])
  if (error) throw error
  return (
    <>
      <Section title="+ Thêm sản phẩm seal / phụ kiện">
        <ProductForm games={opts.games} sets={opts.sets} />
      </Section>
      <Table>
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Loại</th>
            <th>Game</th>
            <th className="text-right">Tồn</th>
          </tr>
        </thead>
        <tbody>
          {data.map((p) => (
            <tr key={p.id}>
              <td>
                <Link
                  href={`/admin/catalog/products/${p.id}`}
                  className="font-medium hover:underline"
                >
                  {p.name}
                </Link>
              </td>
              <td className="text-xs">{p.kind === 'sealed' ? 'Nguyên seal' : 'Phụ kiện'}</td>
              <td className="text-xs">{p.games?.name ?? '—'}</td>
              <td className="text-right font-mono">
                {p.listings.reduce((n, l) => n + l.stock, 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  )
}

async function Sets() {
  const supabase = await createClient()
  const [{ data, error }, opts] = await Promise.all([
    supabase
      .from('sets')
      .select('id, code, name, release_date, total_cards, games(name), cards(count)')
      .order('release_date', { ascending: false, nullsFirst: false }),
    catalogOptions(),
  ])
  if (error) throw error
  return (
    <>
      <Section title="+ Tạo set">
        <SetForm games={opts.games} />
      </Section>
      <Section title="Nhập cả set Pokémon từ Pokémon TCG API">
        <p className="mb-3 text-sm text-muted">
          Tạo set và toàn bộ lá bài kèm ảnh. Giá và tồn kho nhập sau ở trang lá bài hoặc bằng CSV.
        </p>
        <PokemonImportForm />
      </Section>
      <Table>
        <thead>
          <tr>
            <th>Mã</th>
            <th>Tên set</th>
            <th>Game</th>
            <th>Phát hành</th>
            <th className="text-right">Lá bài</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => (
            <tr key={s.id}>
              <td className="font-mono font-semibold">{s.code}</td>
              <td>{s.name}</td>
              <td className="text-xs">{s.games?.name}</td>
              <td className="text-xs">{s.release_date ? formatDate(s.release_date) : '—'}</td>
              <td className="text-right font-mono">
                {s.cards[0]?.count ?? 0}
                {s.total_cards ? ` / ${s.total_cards}` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  )
}

async function Catalog({ searchParams }: Pick<PageProps<'/admin/catalog'>, 'searchParams'>) {
  const sp = await searchParams
  const tab = paramOne(sp.tab) ?? 'cards'
  const q = safeSearch(paramOne(sp.q))
  const page = Math.max(1, Number(paramOne(sp.page)) || 1)
  return (
    <>
      <Tabs
        items={[
          { href: '/admin/catalog?tab=cards', label: 'Lá bài', active: tab === 'cards' },
          {
            href: '/admin/catalog?tab=products',
            label: 'Seal & phụ kiện',
            active: tab === 'products',
          },
          { href: '/admin/catalog?tab=sets', label: 'Set', active: tab === 'sets' },
        ]}
      />
      {tab === 'products' ? <Products /> : tab === 'sets' ? <Sets /> : <Cards q={q} page={page} />}
    </>
  )
}

export default function CatalogPage({ searchParams }: PageProps<'/admin/catalog'>) {
  return (
    <>
      <PageTitle title="Danh mục" />
      <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </>
  )
}
