import { z } from 'zod'

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[^\d+]/g, ''))
  .refine((v) => /^(\+?84|0)\d{9,10}$/.test(v), 'Số điện thoại không hợp lệ')

export const addressSchema = z.object({
  full_name: z.string().trim().min(2, 'Nhập họ tên người nhận').max(100),
  phone,
  province_name: z.string().trim().min(2, 'Chọn tỉnh/thành phố'),
  province_id: z.coerce.number().int().positive().optional().catch(undefined),
  district_name: z.string().trim().max(100).optional().catch(undefined),
  district_id: z.coerce.number().int().positive().optional().catch(undefined),
  ward_name: z.string().trim().min(2, 'Nhập phường/xã').max(100),
  ward_code: z.string().trim().max(20).optional().catch(undefined),
  detail: z.string().trim().min(3, 'Nhập số nhà, tên đường').max(200),
})
export type AddressInput = z.infer<typeof addressSchema>

/** Dữ liệu form → hàng trong bảng addresses / snapshot địa chỉ của đơn. */
export function toAddressRow(input: AddressInput) {
  return {
    full_name: input.full_name,
    phone: input.phone,
    province_id: input.province_id ?? null,
    province_name: input.province_name,
    district_id: input.district_id ?? null,
    district_name: input.district_name || null,
    ward_code: input.ward_code || null,
    ward_name: input.ward_name,
    detail: input.detail,
  }
}

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Nhập họ tên').max(100),
  phone: z.union([z.literal(''), phone]).optional(),
})

export const checkoutSchema = addressSchema.extend({
  email: z.union([z.literal(''), z.string().trim().email('Email không hợp lệ')]).optional(),
  payment_method: z.enum(['cod', 'vietqr', 'vnpay']),
  coupon_code: z.string().trim().max(40).optional(),
  note: z.string().trim().max(500).optional(),
  save_address: z.literal('on').optional(),
})

export const emailLoginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
})

export const signupSchema = emailLoginSchema.extend({
  full_name: z.string().trim().min(2, 'Nhập họ tên').max(100),
})

/** 0912345678 → +84912345678 (định dạng E.164 cho OTP). */
export function toE164(v: string) {
  const digits = v.replace(/\D/g, '')
  if (digits.startsWith('84')) return `+${digits}`
  if (digits.startsWith('0')) return `+84${digits.slice(1)}`
  return `+${digits}`
}

/** Dòng CSV nhập hàng loạt (khớp hàm import_card_listings). */
export const importRowSchema = z.object({
  game: z.string().trim().min(1, 'thiếu game'),
  set_code: z.string().trim().min(1, 'thiếu set_code'),
  set_name: z.string().trim().optional().default(''),
  number: z.string().trim().min(1, 'thiếu number'),
  name: z.string().trim().min(1, 'thiếu name'),
  rarity: z.string().trim().optional().default(''),
  image_url: z
    .union([z.literal(''), z.string().trim().url('image_url không hợp lệ')])
    .optional()
    .default(''),
  condition: z.enum(['NM', 'LP', 'MP', 'HP', 'DMG'], {
    message: 'condition phải là NM/LP/MP/HP/DMG',
  }),
  language: z.enum(['EN', 'JP', 'VN', 'CN']).optional().default('EN'),
  finish: z.enum(['normal', 'holo', 'reverse_holo']).optional().default('normal'),
  first_edition: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform(
      (v) =>
        v === true ||
        (typeof v === 'string' && ['1', 'true', 'yes', 'x'].includes(v.trim().toLowerCase())),
    ),
  price: z.coerce.number().int('price phải là số nguyên').nonnegative('price không âm'),
  stock: z.coerce.number().int('stock phải là số nguyên').nonnegative('stock không âm'),
  sku: z.string().trim().optional().default(''),
})
export type ImportRow = z.infer<typeof importRowSchema>
