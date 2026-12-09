'use server'

import { refresh } from 'next/cache'
import { headers } from 'next/headers'
import { ensureSession } from '@/lib/auth'
import { errorMessage, type ActionState } from '@/lib/errors'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'

async function limited() {
  const ip = clientIp(await headers())
  return !rateLimit(`cart:${ip}`, 60, 60_000)
}

const TOO_FAST: ActionState = {
  ok: false,
  message: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.',
}

export async function addToCart(listingId: string, qty = 1): Promise<ActionState> {
  if (await limited()) return TOO_FAST
  const supabase = await createClient()
  try {
    await ensureSession(supabase)
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
  const { error } = await supabase.rpc('reserve_item', { p_listing_id: listingId, p_qty: qty })
  if (error) return { ok: false, message: errorMessage(error) }
  refresh()
  return { ok: true, message: 'Đã thêm vào giỏ, giữ hàng trong 15 phút.' }
}

export async function addGradedToCart(gradedItemId: string): Promise<ActionState> {
  if (await limited()) return TOO_FAST
  const supabase = await createClient()
  try {
    await ensureSession(supabase)
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
  const { error } = await supabase.rpc('reserve_graded', { p_graded_item_id: gradedItemId })
  if (error) return { ok: false, message: errorMessage(error) }
  refresh()
  return { ok: true, message: 'Đã thêm vào giỏ, giữ hàng trong 15 phút.' }
}

export async function setCartQty(holdId: string, qty: number): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('set_hold_qty', { p_hold_id: holdId, p_qty: qty })
  if (error) return { ok: false, message: errorMessage(error) }
  refresh()
  return { ok: true }
}

export async function removeFromCart(holdId: string): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('release_hold', { p_hold_id: holdId })
  if (error) return { ok: false, message: errorMessage(error) }
  refresh()
  return { ok: true }
}

/** Dùng cho <form action>: bấm trước khi trang hydrate xong vẫn được React chạy lại, không mất thao tác. */
export async function addToCartForm(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const graded = formData.get('graded_item_id')
  const listing = formData.get('listing_id')
  if (typeof graded === 'string' && graded) return addGradedToCart(graded)
  if (typeof listing === 'string' && listing) return addToCart(listing, 1)
  return { ok: false, message: errorMessage('NOT_FOUND') }
}
