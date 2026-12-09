import 'server-only'

import { createClient } from '@/lib/supabase/server'
import { getSessionUser } from '@/lib/auth'
import type { Condition, Finish, Grader, Language } from '@/lib/types'

export type CartLine = {
  holdId: string
  qty: number
  kind: 'single' | 'sealed' | 'accessory' | 'graded'
  href: string
  name: string
  meta: (string | null | undefined | false)[]
  imageUrl: string | null
  color: string
  unitPrice: number
  available: boolean
  /** Có thể tăng thêm bao nhiêu (tồn kho chưa ai giữ + đang giữ). */
  maxQty: number
  condition?: Condition
}

export type Cart = { lines: CartLine[]; subtotal: number; count: number; expiresAt: string | null }

const EMPTY: Cart = { lines: [], subtotal: 0, count: 0, expiresAt: null }

const SELECT = `
  id, qty, expires_at,
  listing:listings (
    id, price, stock, reserved, condition, language, finish, first_edition, status, max_per_customer,
    card:cards ( name, slug, number, image_url, set:sets ( code ), game:games ( color ) ),
    product:products ( name, slug, kind, image_url, game:games ( color ) )
  ),
  graded:graded_items (
    id, price, grader, grade, cert_number, front_image_url, status,
    card:cards ( name, slug, number, image_url, set:sets ( code ), game:games ( color ) )
  )`

type Row = {
  id: string
  qty: number
  expires_at: string
  listing: {
    id: string
    price: number
    stock: number
    reserved: number
    condition: Condition | null
    language: Language
    finish: Finish
    first_edition: boolean
    status: string
    max_per_customer: number | null
    card: {
      name: string
      slug: string
      number: string
      image_url: string | null
      set: { code: string }
      game: { color: string }
    } | null
    product: {
      name: string
      slug: string
      kind: 'sealed' | 'accessory'
      image_url: string | null
      game: { color: string } | null
    } | null
  } | null
  graded: {
    id: string
    price: number
    grader: Grader
    grade: number
    cert_number: string
    front_image_url: string | null
    status: string
    card: {
      name: string
      slug: string
      number: string
      image_url: string | null
      set: { code: string }
      game: { color: string }
    }
  } | null
}

/** Giỏ hàng của phiên hiện tại (đọc qua RLS: chỉ thấy hold của chính mình). */
export async function getCart(): Promise<Cart> {
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return EMPTY

  const { data, error } = await supabase
    .from('cart_holds')
    .select(SELECT)
    .gt('expires_at', new Date().toISOString())
    .order('created_at')
  if (error) throw error

  const rows = (data ?? []) as unknown as Row[]
  const lines: CartLine[] = rows.map((r) => {
    if (r.graded) {
      const g = r.graded
      return {
        holdId: r.id,
        qty: 1,
        kind: 'graded',
        href: `/graded/${g.id}`,
        name: g.card.name,
        meta: [
          g.card.set.code,
          g.card.number,
          g.grader,
          String(Number(g.grade)),
          `#${g.cert_number}`,
        ],
        imageUrl: g.front_image_url ?? g.card.image_url,
        color: g.card.game.color,
        unitPrice: g.price,
        available: g.status === 'reserved',
        maxQty: 1,
      }
    }
    const l = r.listing
    if (!l) {
      return {
        holdId: r.id,
        qty: r.qty,
        kind: 'single',
        href: '#',
        name: 'Sản phẩm không còn bán',
        meta: [],
        imageUrl: null,
        color: '#999999',
        unitPrice: 0,
        available: false,
        maxQty: 0,
      }
    }
    const free = l.stock - l.reserved + r.qty
    const max = Math.min(free, l.max_per_customer ?? 99)
    if (l.card) {
      return {
        holdId: r.id,
        qty: r.qty,
        kind: 'single',
        href: `/card/${l.card.slug}`,
        name: l.card.name,
        meta: [
          l.card.set.code,
          l.card.number,
          l.language,
          l.finish !== 'normal' && l.finish.replace('_', ' '),
          l.first_edition && '1st Ed',
        ],
        imageUrl: l.card.image_url,
        color: l.card.game.color,
        unitPrice: l.price,
        available: l.status === 'active',
        maxQty: max,
        condition: l.condition ?? undefined,
      }
    }
    const p = l.product!
    return {
      holdId: r.id,
      qty: r.qty,
      kind: p.kind,
      href: `/product/${p.slug}`,
      name: p.name,
      meta: [p.kind === 'sealed' ? 'Nguyên seal' : 'Phụ kiện', l.language],
      imageUrl: p.image_url,
      color: p.game?.color ?? '#111111',
      unitPrice: l.price,
      available: l.status === 'active',
      maxQty: max,
    }
  })

  return {
    lines,
    subtotal: lines.reduce((s, l) => s + (l.available ? l.unitPrice * l.qty : 0), 0),
    count: lines.reduce((s, l) => s + l.qty, 0),
    expiresAt: rows.length ? rows.map((r) => r.expires_at).sort()[0] : null,
  }
}

/** Số món trong giỏ (cho header). */
export async function getCartCount() {
  const supabase = await createClient()
  const user = await getSessionUser(supabase)
  if (!user) return 0
  const { data } = await supabase
    .from('cart_holds')
    .select('qty')
    .gt('expires_at', new Date().toISOString())
  return (data ?? []).reduce((s, r) => s + r.qty, 0)
}
