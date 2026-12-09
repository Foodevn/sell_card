import { connection } from 'next/server'
import { CONDITION_LABEL, FINISH_LABEL, formatVND, LANGUAGE_LABEL } from '@/lib/format'
import { createPublicClient } from '@/lib/supabase/public'
import type { CardDetail, Condition, Finish, Language } from '@/lib/types'
import { ConditionBadge, StockBadge, Tag } from '@/components/catalog/badges'
import { AddToCartButton } from '@/components/cart/add-to-cart'

type Row = {
  id: string
  condition?: Condition | null
  language: Language
  finish?: Finish
  first_edition?: boolean
  price: number
  compare_at_price: number | null
  available: number
  max_per_customer: number | null
}

/** Bảng phiên bản của một lá: tình trạng × ngôn ngữ × finish, mỗi dòng giá và tồn kho riêng. */
export function ListingTable({
  rows,
  showCondition = true,
}: {
  rows: Row[]
  showCondition?: boolean
}) {
  if (rows.length === 0) {
    return (
      <p className="border border-dashed border-ink/30 p-6 text-center text-sm text-muted">
        Hiện chưa có hàng.
      </p>
    )
  }
  return (
    <ul className="divide-y divide-grid border-y border-ink">
      {rows.map((l) => (
        <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {showCondition && l.condition && (
              <span title={CONDITION_LABEL[l.condition]}>
                <ConditionBadge condition={l.condition} />
              </span>
            )}
            <Tag>{l.language}</Tag>
            {l.finish && l.finish !== 'normal' && <Tag>{FINISH_LABEL[l.finish]}</Tag>}
            {l.first_edition && <Tag className="border-accent text-accent">1st Edition</Tag>}
            <span className="ml-1 hidden text-xs text-muted sm:inline">
              {showCondition && l.condition
                ? CONDITION_LABEL[l.condition]
                : LANGUAGE_LABEL[l.language]}
            </span>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold">{formatVND(l.price)}</div>
            {l.compare_at_price && l.compare_at_price > l.price && (
              <div className="text-xs text-muted line-through">{formatVND(l.compare_at_price)}</div>
            )}
          </div>
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
            <span className="flex flex-col">
              <StockBadge available={l.available} />
              {l.max_per_customer && (
                <span className="text-[11px] text-muted">Tối đa {l.max_per_customer}/khách</span>
              )}
            </span>
            <AddToCartButton
              listingId={l.id}
              disabled={l.available <= 0}
              size="md"
              label={l.available <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Tồn kho lấy mới mỗi request (không cache), phần còn lại của trang dùng cache. */
export async function LiveCardListings({ cardId }: { cardId: string }) {
  await connection()
  const { data } = await createPublicClient()
    .from('listings')
    .select(
      'id, condition, language, finish, first_edition, price, compare_at_price, stock, reserved, max_per_customer',
    )
    .eq('card_id', cardId)
    .eq('status', 'active')
    .order('language')
    .order('finish')
    .order('condition')
  const rows: Row[] = (data ?? []).map((l) => ({
    ...l,
    available: Math.max(0, l.stock - l.reserved),
  }))
  return <ListingTable rows={rows} />
}

export async function LiveProductListings({ productId }: { productId: string }) {
  await connection()
  const { data } = await createPublicClient()
    .from('listings')
    .select('id, language, price, compare_at_price, stock, reserved, max_per_customer')
    .eq('product_id', productId)
    .eq('status', 'active')
    .order('language')
  const rows: Row[] = (data ?? []).map((l) => ({
    ...l,
    available: Math.max(0, l.stock - l.reserved),
  }))
  return <ListingTable rows={rows} showCondition={false} />
}

export type { Row as ListingRow }
export type CardListing = CardDetail['listings'][number]
