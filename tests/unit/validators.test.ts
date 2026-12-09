import { describe, expect, it } from 'vitest'
import { couponSchema, listingPatchSchema } from '@/lib/admin/schemas'
import { checkoutSchema, importRowSchema, toAddressRow, toE164 } from '@/lib/validators'

describe('toE164', () => {
  it.each([
    ['0912345678', '+84912345678'],
    ['091 234 5678', '+84912345678'],
    ['84912345678', '+84912345678'],
    ['+84912345678', '+84912345678'],
  ])('%s → %s', (input, out) => expect(toE164(input)).toBe(out))
})

describe('checkoutSchema', () => {
  const base = {
    full_name: 'Nguyễn Văn A',
    phone: '0912 345 678',
    province_name: 'Hà Nội',
    ward_name: 'Phường Hoàn Kiếm',
    detail: '12 Hàng Bài',
    payment_method: 'cod',
  }

  it('chuẩn hóa số điện thoại, bỏ trống quận (địa chỉ 2 cấp từ 7/2025)', () => {
    const r = checkoutSchema.parse(base)
    expect(r.phone).toBe('0912345678')
    expect(toAddressRow(r)).toMatchObject({
      district_name: null,
      district_id: null,
      ward_code: null,
    })
  })

  it('từ chối số điện thoại sai và phương thức thanh toán lạ', () => {
    expect(checkoutSchema.safeParse({ ...base, phone: '12345' }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...base, payment_method: 'bitcoin' }).success).toBe(false)
  })

  it('mã GHN không hợp lệ thì bỏ qua thay vì báo lỗi', () => {
    const r = checkoutSchema.parse({ ...base, district_id: 'abc', province_id: '' })
    expect(r.district_id).toBeUndefined()
    expect(r.province_id).toBeUndefined()
  })
})

describe('importRowSchema', () => {
  const row = {
    game: 'pokemon',
    set_code: 'SV08',
    number: '238/191',
    name: 'Pikachu ex',
    condition: 'NM',
    price: '3450000',
    stock: '2',
  }

  it('điền mặc định ngôn ngữ EN, finish normal và ép kiểu số', () => {
    expect(importRowSchema.parse(row)).toMatchObject({
      language: 'EN',
      finish: 'normal',
      first_edition: false,
      price: 3_450_000,
      stock: 2,
    })
  })

  it.each(['1', 'true', 'YES', 'x'])('first_edition "%s" là true', (v) => {
    expect(importRowSchema.parse({ ...row, first_edition: v }).first_edition).toBe(true)
  })

  it('báo lỗi tình trạng không thuộc thang NM/LP/MP/HP/DMG và giá âm', () => {
    expect(importRowSchema.safeParse({ ...row, condition: 'MINT' }).success).toBe(false)
    expect(importRowSchema.safeParse({ ...row, price: '-1' }).success).toBe(false)
    expect(importRowSchema.safeParse({ ...row, price: '12.5' }).success).toBe(false)
  })
})

describe('couponSchema', () => {
  it('viết hoa mã và giới hạn phần trăm ≤ 100', () => {
    expect(couponSchema.parse({ code: 'tet2027', type: 'percent', value: '10' }).code).toBe(
      'TET2027',
    )
    expect(couponSchema.safeParse({ code: 'BIG', type: 'percent', value: '150' }).success).toBe(
      false,
    )
    expect(couponSchema.safeParse({ code: 'BIG', type: 'fixed', value: '150000' }).success).toBe(
      true,
    )
  })

  it('ngày hiệu lực tính theo giờ Việt Nam, hết hạn cuối ngày', () => {
    const c = couponSchema.parse({
      code: 'ABC',
      type: 'fixed',
      value: '1',
      starts_at: '2027-01-01',
      ends_at: '2027-01-31',
    })
    expect(c.starts_at).toBe('2026-12-31T17:00:00.000Z')
    expect(c.ends_at).toBe('2027-01-31T16:59:59.000Z')
  })
})

describe('listingPatchSchema', () => {
  it('ô trống thành null', () => {
    expect(
      listingPatchSchema.parse({
        price: '1000',
        stock: '1',
        status: 'active',
        compare_at_price: '',
        max_per_customer: '',
      }),
    ).toMatchObject({
      compare_at_price: null,
      max_per_customer: null,
    })
  })
})
