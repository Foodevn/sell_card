'use server'

import { randomUUID } from 'node:crypto'
import { refresh, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import {
  cardSchema,
  couponSchema,
  gradedSchema,
  listingPatchSchema,
  newListingSchema,
  productSchema,
  setSchema,
  shipmentSchema,
} from '@/lib/admin/schemas'
import { requireStaff } from '@/lib/auth'
import { CATALOG_TAG } from '@/lib/catalog'
import { sendEmail } from '@/lib/email'
import { errorMessage, type ActionState } from '@/lib/errors'
import { createGhnOrder, estimateWeight, ghnConfigured } from '@/lib/shipping/ghn'
import { createAdminClient } from '@/lib/supabase/admin'
import { importRowSchema } from '@/lib/validators'
import type { OrderSnapshot, OrderStatus } from '@/lib/types'

type Supabase = Awaited<ReturnType<typeof requireStaff>>['supabase']

const fail = (e: unknown): ActionState => ({ ok: false, message: errorMessage(e) })
const first = (e: { issues: { message: string }[] }): ActionState => ({
  ok: false,
  message: e.issues[0].message,
})

/** Dữ liệu danh mục đổi: xóa cache trang danh mục/chi tiết để khách thấy ngay. */
function catalogChanged() {
  updateTag(CATALOG_TAG)
}

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Tải ảnh lên bucket "catalog" (RLS: chỉ nhân viên được ghi), trả về URL công khai. */
async function uploadImage(supabase: Supabase, file: FormDataEntryValue | null, folder: string) {
  if (!(file instanceof File) || file.size === 0) return null
  if (!file.type.startsWith('image/')) throw new Error('Chỉ nhận file ảnh')
  if (file.size > 5 * 1024 * 1024) throw new Error('Ảnh tối đa 5 MB')
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${folder}/${randomUUID()}.${ext}`
  const { error } = await supabase.storage
    .from('catalog')
    .upload(path, file, { contentType: file.type })
  if (error) throw error
  return supabase.storage.from('catalog').getPublicUrl(path).data.publicUrl
}

// ---------------------------------------------------------------- Tồn kho

export async function updateListing(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = listingPatchSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  const { data: current } = await supabase.from('listings').select('reserved').eq('id', id).single()
  if (current && parsed.data.stock < current.reserved) {
    return {
      ok: false,
      message: `Đang có ${current.reserved} món trong giỏ khách, tồn kho không được thấp hơn.`,
    }
  }
  const { error } = await supabase.from('listings').update(parsed.data).eq('id', id)
  if (error) return fail(error)
  catalogChanged()
  return { ok: true, message: 'Đã lưu' }
}

export async function addListing(
  target: { cardId?: string; productId?: string },
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = newListingSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  const v = parsed.data
  const row = target.cardId
    ? {
        card_id: target.cardId,
        condition: v.condition ?? 'NM',
        language: v.language,
        finish: v.finish ?? 'normal',
        first_edition: v.first_edition,
        price: v.price,
        stock: v.stock,
        sku: v.sku,
      }
    : {
        product_id: target.productId,
        language: v.language,
        price: v.price,
        stock: v.stock,
        sku: v.sku,
      }
  const { error } = await supabase.from('listings').insert({ ...row, status: 'active' as const })
  if (error) return fail(error)
  catalogChanged()
  return { ok: true, message: 'Đã thêm phiên bản' }
}

// ---------------------------------------------------------------- Danh mục

export async function createSet(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = setSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  const v = parsed.data
  const { error } = await supabase
    .from('sets')
    .insert({ ...v, code: v.code.toUpperCase(), slug: slugify(v.code) })
  if (error) return fail(error)
  catalogChanged()
  return { ok: true, message: `Đã tạo set ${v.code.toUpperCase()}` }
}

export async function saveCard(
  cardId: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = cardSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  let imageUrl: string | null
  try {
    imageUrl =
      (await uploadImage(supabase, formData.get('image'), 'cards')) ?? parsed.data.image_url
  } catch (e) {
    return fail(e)
  }
  const values = { ...parsed.data, image_url: imageUrl }

  if (cardId) {
    const { error } = await supabase.from('cards').update(values).eq('id', cardId)
    if (error) return fail(error)
    catalogChanged()
    return { ok: true, message: 'Đã lưu lá bài' }
  }

  const { data: set } = await supabase
    .from('sets')
    .select('code, game_id')
    .eq('id', values.set_id)
    .single()
  if (!set) return { ok: false, message: 'Không tìm thấy set' }
  const { data: slug } = await supabase.rpc('card_slug', {
    p_set_code: set.code,
    p_number: values.number,
    p_name: values.name,
  })
  const { data, error } = await supabase
    .from('cards')
    .insert({ ...values, game_id: set.game_id, slug: slug as string })
    .select('id')
    .single()
  if (error) return fail(error)
  catalogChanged()
  redirect(`/admin/catalog/cards/${data.id}`)
}

export async function saveProduct(
  productId: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = productSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  let imageUrl: string | null
  try {
    imageUrl =
      (await uploadImage(supabase, formData.get('image'), 'products')) ?? parsed.data.image_url
  } catch (e) {
    return fail(e)
  }
  const values = { ...parsed.data, image_url: imageUrl }

  if (productId) {
    const { error } = await supabase.from('products').update(values).eq('id', productId)
    if (error) return fail(error)
    catalogChanged()
    return { ok: true, message: 'Đã lưu sản phẩm' }
  }
  const { data, error } = await supabase
    .from('products')
    .insert({ ...values, slug: `${slugify(values.name)}-${randomUUID().slice(0, 4)}` })
    .select('id')
    .single()
  if (error) return fail(error)
  catalogChanged()
  redirect(`/admin/catalog/products/${data.id}`)
}

type TcgCard = {
  id: string
  number: string
  name: string
  rarity?: string
  images?: { large?: string; small?: string }
}
type TcgSet = {
  id: string
  name: string
  ptcgoCode?: string
  releaseDate?: string
  printedTotal?: number
}

/**
 * Nhập cả set Pokémon từ Pokémon TCG API (api.pokemontcg.io): tạo set và lá bài, chưa tạo phiên bản bán.
 * Giá và tồn kho nhập sau ở trang lá bài hoặc bằng CSV.
 */
export async function importPokemonSet(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const setId = String(formData.get('set_id') ?? '')
    .trim()
    .toLowerCase()
  if (!/^[a-z0-9.-]{2,20}$/.test(setId))
    return { ok: false, message: 'Mã set không hợp lệ, ví dụ sv8 hoặc sv3pt5' }

  const headers: HeadersInit = process.env.POKEMONTCG_API_KEY
    ? { 'X-Api-Key': process.env.POKEMONTCG_API_KEY }
    : {}
  let set: TcgSet
  const cards: TcgCard[] = []
  try {
    const sres = await fetch(`https://api.pokemontcg.io/v2/sets/${setId}`, {
      headers,
      cache: 'no-store',
    })
    if (!sres.ok)
      return { ok: false, message: `Không tìm thấy set "${setId}" trên Pokémon TCG API` }
    set = ((await sres.json()) as { data: TcgSet }).data
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(
        `https://api.pokemontcg.io/v2/cards?q=set.id:${setId}&page=${page}&pageSize=250&select=id,number,name,rarity,images`,
        { headers, cache: 'no-store' },
      )
      if (!res.ok) break
      const body = (await res.json()) as { data: TcgCard[]; totalCount: number }
      cards.push(...body.data)
      if (cards.length >= body.totalCount || body.data.length === 0) break
    }
  } catch {
    return { ok: false, message: 'Không kết nối được Pokémon TCG API' }
  }

  const { data: game } = await supabase.from('games').select('id').eq('slug', 'pokemon').single()
  if (!game) return { ok: false, message: 'Chưa có game "pokemon"' }
  const code = (set.ptcgoCode || set.id).toUpperCase()
  const { data: dbSet, error: setError } = await supabase
    .from('sets')
    .upsert(
      {
        game_id: game.id,
        code,
        slug: slugify(code),
        name: set.name,
        release_date: set.releaseDate?.replaceAll('/', '-') ?? null,
        total_cards: set.printedTotal ?? null,
      },
      { onConflict: 'game_id,slug' },
    )
    .select('id')
    .single()
  if (setError) return fail(setError)

  const rows = await Promise.all(
    cards.map(async (c) => {
      const { data: slug } = await supabase.rpc('card_slug', {
        p_set_code: code,
        p_number: c.number,
        p_name: c.name,
      })
      return {
        set_id: dbSet.id,
        game_id: game.id,
        number: c.number,
        name: c.name,
        rarity: c.rarity ?? null,
        image_url: c.images?.large ?? c.images?.small ?? null,
        slug: slug as string,
      }
    }),
  )
  const { error } = await supabase.from('cards').upsert(rows, { onConflict: 'set_id,number,name' })
  if (error) return fail(error)
  catalogChanged()
  return { ok: true, message: `Đã nhập set ${set.name} (${code}): ${rows.length} lá bài` }
}

// ---------------------------------------------------------------- Thẻ grade

export async function createGraded(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = gradedSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  const { card_slug, ...v } = parsed.data
  const { data: card } = await supabase
    .from('cards')
    .select('id')
    .eq('slug', card_slug)
    .maybeSingle()
  if (!card) return { ok: false, message: 'Không tìm thấy lá bài, hãy chọn từ danh sách gợi ý' }
  try {
    const [front, back] = await Promise.all([
      uploadImage(supabase, formData.get('front_image'), 'graded'),
      uploadImage(supabase, formData.get('back_image'), 'graded'),
    ])
    const { error } = await supabase
      .from('graded_items')
      .insert({ ...v, card_id: card.id, front_image_url: front, back_image_url: back })
    if (error) return fail(error)
  } catch (e) {
    return fail(e)
  }
  catalogChanged()
  return { ok: true, message: `Đã thêm ${v.grader} ${v.grade} #${v.cert_number}` }
}

export async function updateGraded(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const price = Number(formData.get('price'))
  const status = String(formData.get('status'))
  if (!Number.isInteger(price) || price < 0) return { ok: false, message: 'Giá không hợp lệ' }
  if (!['draft', 'available', 'sold'].includes(status))
    return { ok: false, message: 'Trạng thái không hợp lệ' }
  const { data: item } = await supabase.from('graded_items').select('status').eq('id', id).single()
  if (item?.status === 'reserved')
    return { ok: false, message: 'Thẻ đang nằm trong giỏ hoặc đơn của khách' }
  const { error } = await supabase
    .from('graded_items')
    .update({ price, status: status as 'draft' | 'available' | 'sold' })
    .eq('id', id)
  if (error) return fail(error)
  catalogChanged()
  return { ok: true, message: 'Đã lưu' }
}

// ---------------------------------------------------------------- Nhập CSV

export async function importListings(
  rows: unknown[],
): Promise<ActionState & { inserted?: number; updated?: number }> {
  const { supabase } = await requireStaff()
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, message: 'Không có dòng nào' }
  if (rows.length > 2000) return { ok: false, message: 'Tối đa 2000 dòng mỗi lần' }
  // Kiểm tra lại ở server: không tin dữ liệu đã kiểm ở trình duyệt.
  const valid = []
  for (const [i, r] of rows.entries()) {
    const p = importRowSchema.safeParse(r)
    if (!p.success) return { ok: false, message: `Dòng ${i + 2}: ${p.error.issues[0].message}` }
    valid.push(p.data)
  }
  let inserted = 0
  let updated = 0
  for (let i = 0; i < valid.length; i += 200) {
    const { data, error } = await supabase.rpc('import_card_listings', {
      p_rows: valid.slice(i, i + 200),
    })
    if (error)
      return {
        ok: false,
        message: `Lỗi ở nhóm dòng ${i + 2}–${Math.min(i + 201, valid.length + 1)}: ${errorMessage(error)}`,
        inserted,
        updated,
      }
    const r = data as { inserted: number; updated: number }
    inserted += r.inserted
    updated += r.updated
  }
  catalogChanged()
  return {
    ok: true,
    message: `Đã nhập ${inserted} phiên bản mới, cập nhật ${updated}`,
    inserted,
    updated,
  }
}

// ---------------------------------------------------------------- Đơn hàng

async function orderEmailFor(supabase: Supabase, orderId: string) {
  const { data } = await supabase.from('orders').select('code, email').eq('id', orderId).single()
  return data
}

export async function confirmPayment(orderId: string): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const { error } = await supabase.rpc('confirm_manual_payment', { p_order_id: orderId })
  if (error) return fail(error)
  refresh()
  return { ok: true, message: 'Đã xác nhận thanh toán' }
}

export async function setOrderStatus(
  orderId: string,
  status: OrderStatus,
  reason?: string,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  if ((status === 'cancelled' || status === 'refunded') && !reason?.trim()) {
    return { ok: false, message: 'Nhập lý do' }
  }
  const { error } = await supabase.rpc('update_order_status', {
    p_order_id: orderId,
    p_status: status,
    p_reason: reason?.trim() || undefined,
  })
  if (error) return fail(error)
  // Hủy đơn trả hàng về kho → số tồn trên trang danh mục đổi.
  if (status === 'cancelled') catalogChanged()
  refresh()
  return { ok: true, message: 'Đã cập nhật trạng thái' }
}

export async function addShipment(
  orderId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff()
  const parsed = shipmentSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  const { error } = await supabase
    .from('shipments')
    .insert({ order_id: orderId, ...parsed.data, status: 'created' })
  if (error) return fail(error)
  await notifyShipped(supabase, orderId, parsed.data.carrier, parsed.data.tracking_code)
  refresh()
  return { ok: true, message: 'Đã lưu mã vận đơn' }
}

async function notifyShipped(
  supabase: Supabase,
  orderId: string,
  carrier: string,
  tracking: string,
) {
  const order = await orderEmailFor(supabase, orderId)
  if (!order?.email) return
  await sendEmail(
    order.email,
    `Đơn ${order.code} đã được gửi đi`,
    `<p>Đơn <b>${order.code}</b> đã giao cho ${carrier.toUpperCase()}.</p><p>Mã vận đơn: <b>${tracking}</b></p>`,
  )
}

type ShippingAddress = {
  full_name: string
  phone: string
  detail: string
  ward_name: string
  ward_code: string | null
  district_name: string | null
  district_id: number | null
  province_name: string
}

/** Tạo vận đơn GHN từ địa chỉ của đơn (cần mã quận và mã phường GHN). */
export async function createGhnShipment(orderId: string): Promise<ActionState> {
  const { supabase } = await requireStaff()
  if (!ghnConfigured()) return { ok: false, message: 'Chưa cấu hình GHN' }
  const { data: order } = await supabase
    .from('orders')
    .select(
      'code, total, payment_method, paid_at, shipping_address, order_items(qty, unit_price, snapshot)',
    )
    .eq('id', orderId)
    .single()
  if (!order) return { ok: false, message: 'Không tìm thấy đơn' }
  const addr = order.shipping_address as unknown as ShippingAddress
  if (!addr.district_id || !addr.ward_code) {
    return {
      ok: false,
      message: 'Địa chỉ thiếu mã quận/phường GHN, hãy tạo vận đơn trên GHN rồi nhập mã thủ công',
    }
  }
  const items = order.order_items.map((it) => ({
    ...it,
    snapshot: it.snapshot as unknown as OrderSnapshot,
  }))
  try {
    const { trackingCode, fee } = await createGhnOrder({
      orderCode: order.code,
      toName: addr.full_name,
      toPhone: addr.phone,
      toAddress: [addr.detail, addr.ward_name, addr.district_name, addr.province_name]
        .filter(Boolean)
        .join(', '),
      toWardCode: addr.ward_code,
      toDistrictId: addr.district_id,
      codAmount: order.payment_method === 'cod' && !order.paid_at ? order.total : 0,
      insuranceValue: order.total,
      weight: estimateWeight(items.map((it) => ({ kind: it.snapshot.kind, qty: it.qty }))),
      items: items.map((it) => ({
        name: it.snapshot.name,
        quantity: it.qty,
        price: it.unit_price,
      })),
    })
    const { error } = await supabase
      .from('shipments')
      .insert({
        order_id: orderId,
        carrier: 'ghn',
        tracking_code: trackingCode,
        fee,
        status: 'created',
      })
    if (error) return fail(error)
    await notifyShipped(supabase, orderId, 'ghn', trackingCode)
  } catch (e) {
    return fail(e)
  }
  refresh()
  return { ok: true, message: 'Đã tạo vận đơn GHN' }
}

// ---------------------------------------------------------------- Mã giảm giá (admin)

export async function createCoupon(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff({ admin: true })
  const parsed = couponSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return first(parsed.error)
  const { error } = await supabase.from('coupons').insert(parsed.data)
  if (error) return fail(error)
  refresh()
  return { ok: true, message: `Đã tạo mã ${parsed.data.code}` }
}

export async function toggleCoupon(id: string, active: boolean) {
  const { supabase } = await requireStaff({ admin: true })
  await supabase.from('coupons').update({ active }).eq('id', id)
  refresh()
}

// ---------------------------------------------------------------- Nhân viên (admin)

export async function addStaff(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff({ admin: true })
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const role = formData.get('role') === 'admin' ? 'admin' : 'staff'
  const admin = createAdminClient()
  // Tìm tài khoản theo email (người được thêm phải đăng ký trước).
  const { data: profileId } = await admin.rpc('find_user_by_email', { p_email: email })
  if (!profileId)
    return { ok: false, message: 'Chưa có tài khoản với email này. Nhờ người đó đăng ký trước.' }
  const { error } = await admin.from('staff').upsert({ user_id: profileId as string, role })
  if (error) return fail(error)
  refresh()
  return { ok: true, message: `Đã cấp quyền ${role} cho ${email}` }
}

export async function setStaffRole(userId: string, role: 'admin' | 'staff') {
  const { user, supabase } = await requireStaff({ admin: true })
  if (userId === user.id) return { ok: false, message: 'Không tự đổi quyền của mình' }
  await supabase.from('staff').update({ role }).eq('user_id', userId)
  refresh()
  return { ok: true }
}

export async function removeStaff(userId: string) {
  const { user, supabase } = await requireStaff({ admin: true })
  if (userId === user.id) return { ok: false, message: 'Không tự xóa quyền của mình' }
  await supabase.from('staff').delete().eq('user_id', userId)
  refresh()
  return { ok: true }
}
