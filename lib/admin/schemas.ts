import { z } from 'zod'

const money = z.coerce
  .number()
  .int('Giá phải là số nguyên')
  .min(0, 'Giá không âm')
  .max(10_000_000_000)
const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || null)

export const listingPatchSchema = z.object({
  price: money,
  stock: z.coerce.number().int().min(0, 'Tồn kho không âm').max(100_000),
  status: z.enum(['draft', 'active', 'archived']),
  compare_at_price: z
    .union([z.literal(''), money])
    .optional()
    .transform((v) => (v === '' || v === undefined ? null : v)),
  max_per_customer: z
    .union([z.literal(''), z.coerce.number().int().positive()])
    .optional()
    .transform((v) => (v === '' || v === undefined ? null : v)),
})

export const newListingSchema = z.object({
  condition: z.enum(['NM', 'LP', 'MP', 'HP', 'DMG']).optional(),
  language: z.enum(['EN', 'JP', 'VN', 'CN']).default('EN'),
  finish: z.enum(['normal', 'holo', 'reverse_holo']).optional(),
  first_edition: z
    .literal('on')
    .optional()
    .transform((v) => v === 'on'),
  price: money,
  stock: z.coerce.number().int().min(0).max(100_000),
  sku: optionalText,
})

export const cardSchema = z.object({
  set_id: z.string().uuid('Chọn set'),
  number: z.string().trim().min(1, 'Nhập số thứ tự').max(20),
  name: z.string().trim().min(1, 'Nhập tên lá bài').max(200),
  rarity: optionalText,
  image_url: z
    .union([z.literal(''), z.string().trim().url('Link ảnh không hợp lệ')])
    .optional()
    .transform((v) => v || null),
})

export const setSchema = z.object({
  game_id: z.string().uuid('Chọn game'),
  code: z.string().trim().min(1, 'Nhập mã set').max(20),
  name: z.string().trim().min(1, 'Nhập tên set').max(200),
  release_date: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || null),
})

export const productSchema = z.object({
  kind: z.enum(['sealed', 'accessory']),
  game_id: z
    .string()
    .optional()
    .transform((v) => v || null),
  set_id: z
    .string()
    .optional()
    .transform((v) => v || null),
  name: z.string().trim().min(2, 'Nhập tên sản phẩm').max(200),
  description: optionalText,
  image_url: z
    .union([z.literal(''), z.string().trim().url('Link ảnh không hợp lệ')])
    .optional()
    .transform((v) => v || null),
})

export const gradedSchema = z.object({
  card_slug: z.string().trim().min(1, 'Chọn lá bài'),
  grader: z.enum(['PSA', 'BGS', 'CGC']),
  grade: z.coerce.number().min(1).max(10),
  cert_number: z.string().trim().min(4, 'Nhập số chứng nhận').max(30),
  language: z.enum(['EN', 'JP', 'VN', 'CN']).default('EN'),
  price: money,
  status: z.enum(['draft', 'available']).default('available'),
  note: optionalText,
})

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, 'Mã 3–30 ký tự: chữ, số, - hoặc _'),
    type: z.enum(['percent', 'fixed']),
    value: z.coerce.number().int().positive('Giá trị phải lớn hơn 0'),
    min_total: z.coerce.number().int().min(0).default(0),
    max_discount: z
      .union([z.literal(''), z.coerce.number().int().positive()])
      .optional()
      .transform((v) => (v === '' || v === undefined ? null : v)),
    max_uses: z
      .union([z.literal(''), z.coerce.number().int().positive()])
      .optional()
      .transform((v) => (v === '' || v === undefined ? null : v)),
    starts_at: z
      .string()
      .optional()
      .transform((v) => (v ? new Date(`${v}T00:00:00+07:00`).toISOString() : null)),
    ends_at: z
      .string()
      .optional()
      .transform((v) => (v ? new Date(`${v}T23:59:59+07:00`).toISOString() : null)),
  })
  .refine((c) => c.type !== 'percent' || c.value <= 100, {
    message: 'Phần trăm tối đa 100',
    path: ['value'],
  })

export const shipmentSchema = z.object({
  carrier: z.enum(['ghn', 'ghtk', 'viettelpost', 'vnpost', 'other']),
  tracking_code: z.string().trim().min(4, 'Nhập mã vận đơn').max(50),
})
