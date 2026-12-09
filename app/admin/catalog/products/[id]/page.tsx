import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { catalogOptions } from '@/lib/admin/options'
import { createClient } from '@/lib/supabase/server'
import { AddListingForm, ProductForm } from '@/components/admin/catalog-forms'
import { ListingsEditor } from '@/components/admin/listings-editor'
import { PageTitle } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Sản phẩm' }

async function ProductEditor({
  params,
}: Pick<PageProps<'/admin/catalog/products/[id]'>, 'params'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const supabase = await createClient()
  const [{ data: product }, opts] = await Promise.all([
    supabase
      .from('products')
      .select(
        'id, kind, game_id, set_id, name, description, image_url, slug, listings(id, price, compare_at_price, stock, reserved, status, max_per_customer, condition, language, finish, first_edition, sku)',
      )
      .eq('id', id)
      .maybeSingle(),
    catalogOptions(),
  ])
  if (!product) notFound()
  return (
    <>
      <PageTitle title={product.name}>
        <Link href={`/product/${product.slug}`} className="text-sm underline" target="_blank">
          Xem trên cửa hàng ↗
        </Link>
      </PageTitle>
      <div className="space-y-8">
        <section className="border border-ink bg-white p-4">
          <ProductForm games={opts.games} sets={opts.sets} product={product} />
        </section>
        <section>
          <h2 className="mb-2 font-semibold">Phiên bản đang bán (theo ngôn ngữ)</h2>
          <ListingsEditor listings={product.listings} />
        </section>
        <section className="border border-ink bg-white p-4">
          <h2 className="mb-3 font-semibold">Thêm phiên bản</h2>
          <AddListingForm target={{ productId: product.id }} kind="product" />
        </section>
      </div>
    </>
  )
}

export default function AdminProductPage({ params }: PageProps<'/admin/catalog/products/[id]'>) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-paper" />}>
      <ProductEditor params={params} />
    </Suspense>
  )
}
