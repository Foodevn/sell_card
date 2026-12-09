import 'server-only'

// Giao Hàng Nhanh: https://api.ghn.vn/home/docs/detail
// Chưa cấu hình GHN_TOKEN thì dùng phí ship cố định (SHIPPING_FLAT_FEE) để dev và test.

const API = () => process.env.GHN_API_URL ?? 'https://dev-online-gateway.ghn.vn/shiip/public-api'

export function ghnConfigured() {
  return Boolean(
    process.env.GHN_TOKEN && process.env.GHN_SHOP_ID && process.env.GHN_FROM_DISTRICT_ID,
  )
}

async function ghn<T>(path: string, body?: unknown, method: 'GET' | 'POST' = 'POST'): Promise<T> {
  const res = await fetch(`${API()}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Token: process.env.GHN_TOKEN ?? '',
      ShopId: process.env.GHN_SHOP_ID ?? '',
    },
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    signal: AbortSignal.timeout(8000),
  })
  const json = (await res.json()) as { code: number; message: string; data: T }
  if (json.code !== 200) throw new Error(`GHN: ${json.message}`)
  return json.data
}

export async function ghnProvinces() {
  const data = await ghn<{ ProvinceID: number; ProvinceName: string }[]>(
    '/master-data/province',
    undefined,
    'GET',
  )
  return data
    .map((p) => ({ id: p.ProvinceID, name: p.ProvinceName }))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
}

export async function ghnDistricts(provinceId: number) {
  const data = await ghn<{ DistrictID: number; DistrictName: string }[]>('/master-data/district', {
    province_id: provinceId,
  })
  return data.map((d) => ({ id: d.DistrictID, name: d.DistrictName }))
}

export async function ghnWards(districtId: number) {
  const data = await ghn<{ WardCode: string; WardName: string }[]>('/master-data/ward', {
    district_id: districtId,
  })
  return (data ?? []).map((w) => ({ code: w.WardCode, name: w.WardName }))
}

/** Gói thẻ nhẹ: ~20 g mỗi lá, hộp seal ~600 g; tối thiểu 200 g gồm hộp bảo vệ. */
export function estimateWeight(items: { kind: string; qty: number }[]) {
  const grams = items.reduce(
    (g, i) => g + i.qty * (i.kind === 'sealed' ? 600 : i.kind === 'accessory' ? 250 : 20),
    0,
  )
  return Math.max(200, grams)
}

export async function shippingFee(input: {
  districtId?: number | null
  wardCode?: string | null
  weight: number
  insuranceValue: number
}): Promise<{ fee: number; source: 'ghn' | 'flat' }> {
  const flat = Number(process.env.SHIPPING_FLAT_FEE ?? 30000)
  if (!ghnConfigured() || !input.districtId || !input.wardCode) return { fee: flat, source: 'flat' }
  const data = await ghn<{ total: number }>('/v2/shipping-order/fee', {
    service_type_id: 2,
    from_district_id: Number(process.env.GHN_FROM_DISTRICT_ID),
    to_district_id: input.districtId,
    to_ward_code: input.wardCode,
    weight: input.weight,
    length: 20,
    width: 15,
    height: 8,
    // Bảo hiểm hàng giá trị cao (GHN tối đa 5 triệu).
    insurance_value: Math.min(input.insuranceValue, 5_000_000),
  })
  return { fee: data.total, source: 'ghn' }
}

/** Tạo vận đơn GHN từ admin. Trả về mã vận đơn. */
export async function createGhnOrder(input: {
  orderCode: string
  toName: string
  toPhone: string
  toAddress: string
  toWardCode: string
  toDistrictId: number
  codAmount: number
  insuranceValue: number
  weight: number
  items: { name: string; quantity: number; price: number }[]
}) {
  const data = await ghn<{ order_code: string; total_fee: number }>('/v2/shipping-order/create', {
    payment_type_id: 1,
    required_note: 'CHOXEMHANGKHONGTHU',
    client_order_code: input.orderCode,
    to_name: input.toName,
    to_phone: input.toPhone,
    to_address: input.toAddress,
    to_ward_code: input.toWardCode,
    to_district_id: input.toDistrictId,
    cod_amount: input.codAmount,
    insurance_value: Math.min(input.insuranceValue, 5_000_000),
    weight: input.weight,
    length: 20,
    width: 15,
    height: 8,
    service_type_id: 2,
    items: input.items,
  })
  return { trackingCode: data.order_code, fee: data.total_fee }
}
