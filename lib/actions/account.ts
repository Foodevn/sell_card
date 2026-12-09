'use server'

import { refresh } from 'next/cache'
import { getMember } from '@/lib/auth'
import { errorMessage, type ActionState } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'
import { addressSchema, profileSchema, toAddressRow } from '@/lib/validators'

async function member() {
  const supabase = await createClient()
  const user = await getMember(supabase)
  if (!user) throw new Error('AUTH_REQUIRED')
  return { supabase, user }
}

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }
  const { supabase, user } = await member()
  const { error } = await supabase
    .from('profiles')
    .update({ full_name: parsed.data.full_name, phone: parsed.data.phone || null })
    .eq('id', user.id)
  if (error) return { ok: false, message: errorMessage(error) }
  refresh()
  return { ok: true, message: 'Đã lưu thông tin.' }
}

export async function saveAddress(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = addressSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }
  const { supabase, user } = await member()
  const id = String(formData.get('id') ?? '')
  const row = toAddressRow(parsed.data)

  if (id) {
    const { error } = await supabase.from('addresses').update(row).eq('id', id)
    if (error) return { ok: false, message: errorMessage(error) }
  } else {
    const { count } = await supabase.from('addresses').select('id', { count: 'exact', head: true })
    if ((count ?? 0) >= 10) return { ok: false, message: 'Tối đa 10 địa chỉ.' }
    const { error } = await supabase
      .from('addresses')
      .insert({ ...row, user_id: user.id, is_default: !count })
    if (error) return { ok: false, message: errorMessage(error) }
  }
  refresh()
  return { ok: true, message: 'Đã lưu địa chỉ.' }
}

export async function deleteAddress(id: string) {
  const { supabase } = await member()
  const { data } = await supabase
    .from('addresses')
    .delete()
    .eq('id', id)
    .select('is_default')
    .maybeSingle()
  if (data?.is_default) {
    // Xóa địa chỉ mặc định thì lấy địa chỉ mới nhất còn lại làm mặc định.
    const { data: next } = await supabase
      .from('addresses')
      .select('id')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (next) await supabase.from('addresses').update({ is_default: true }).eq('id', next.id)
  }
  refresh()
}

export async function setDefaultAddress(id: string) {
  const { supabase } = await member()
  // Index addresses_one_default chỉ cho một địa chỉ mặc định: bỏ cái cũ trước.
  await supabase.from('addresses').update({ is_default: false }).eq('is_default', true)
  await supabase.from('addresses').update({ is_default: true }).eq('id', id)
  refresh()
}

/** Khách tự hủy đơn khi shop chưa đóng gói. Hàm DB kiểm tra quyền và trạng thái. */
export async function cancelOrder(orderId: string): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('cancel_my_order', { p_order_id: orderId })
  if (error) return { ok: false, message: errorMessage(error) }
  refresh()
  return { ok: true, message: 'Đã hủy đơn.' }
}
