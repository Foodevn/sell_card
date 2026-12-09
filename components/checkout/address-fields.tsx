'use client'

import { useEffect, useState } from 'react'
import { ghnLocations } from '@/lib/actions/checkout'
import { VN_PROVINCES } from '@/lib/vn-provinces'
import { Field, Input, Select } from '@/components/ui/field'

export type SavedAddress = {
  id: string
  full_name: string
  phone: string
  province_id: number | null
  province_name: string
  district_id: number | null
  district_name: string | null
  ward_code: string | null
  ward_name: string
  detail: string
  is_default: boolean
}

type Opt = { value: string; label: string }

/**
 * Ô địa chỉ. Có GHN: chọn tỉnh → quận → phường theo mã GHN (để tính phí ship chính xác).
 * Chưa có GHN: chọn tỉnh (34 tỉnh mới) và nhập phường/xã.
 */
export function AddressFields({
  ghn,
  initial,
  onLocationChange,
}: {
  ghn: boolean
  initial?: Partial<SavedAddress>
  onLocationChange?: (loc: { districtId?: number; wardCode?: string; province?: string }) => void
}) {
  const [provinces, setProvinces] = useState<Opt[]>([])
  const [districts, setDistricts] = useState<Opt[]>([])
  const [wards, setWards] = useState<Opt[]>([])
  const [province, setProvince] = useState<Opt | null>(
    initial?.province_name
      ? { value: String(initial.province_id ?? ''), label: initial.province_name }
      : null,
  )
  const [district, setDistrict] = useState<Opt | null>(
    initial?.district_name
      ? { value: String(initial.district_id ?? ''), label: initial.district_name }
      : null,
  )
  const [ward, setWard] = useState<Opt | null>(
    initial?.ward_name ? { value: initial.ward_code ?? '', label: initial.ward_name } : null,
  )

  useEffect(() => {
    if (ghn) ghnLocations('province').then(setProvinces)
  }, [ghn])
  useEffect(() => {
    if (ghn && province?.value) ghnLocations('district', Number(province.value)).then(setDistricts)
  }, [ghn, province?.value])
  useEffect(() => {
    if (ghn && district?.value) ghnLocations('ward', Number(district.value)).then(setWards)
  }, [ghn, district?.value])
  useEffect(() => {
    onLocationChange?.({
      districtId: district?.value ? Number(district.value) : undefined,
      wardCode: ward?.value || undefined,
      province: province?.label,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [district?.value, ward?.value, province?.label])

  const pick = (opts: Opt[], value: string) => opts.find((o) => o.value === value) ?? null

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Họ tên người nhận">
        <Input name="full_name" required autoComplete="name" defaultValue={initial?.full_name} />
      </Field>
      <Field label="Số điện thoại">
        <Input
          name="phone"
          required
          inputMode="tel"
          autoComplete="tel"
          defaultValue={initial?.phone}
          placeholder="09xx xxx xxx"
        />
      </Field>

      {ghn ? (
        <>
          <Field label="Tỉnh / thành phố">
            <Select
              required
              value={province?.value ?? ''}
              onChange={(e) => {
                setProvince(pick(provinces, e.target.value))
                setDistrict(null)
                setWard(null)
                setWards([])
              }}
            >
              <option value="">Chọn tỉnh / thành phố</option>
              {provinces.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Quận / huyện (theo GHN)">
            <Select
              required
              value={district?.value ?? ''}
              disabled={!province}
              onChange={(e) => {
                setDistrict(pick(districts, e.target.value))
                setWard(null)
              }}
            >
              <option value="">Chọn quận / huyện</option>
              {districts.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Phường / xã">
            <Select
              required
              value={ward?.value ?? ''}
              disabled={!district}
              onChange={(e) => setWard(pick(wards, e.target.value))}
            >
              <option value="">Chọn phường / xã</option>
              {wards.map((w) => (
                <option key={w.value} value={w.value}>
                  {w.label}
                </option>
              ))}
            </Select>
          </Field>
          <input type="hidden" name="province_id" value={province?.value ?? ''} />
          <input type="hidden" name="province_name" value={province?.label ?? ''} />
          <input type="hidden" name="district_id" value={district?.value ?? ''} />
          <input type="hidden" name="district_name" value={district?.label ?? ''} />
          <input type="hidden" name="ward_code" value={ward?.value ?? ''} />
          <input type="hidden" name="ward_name" value={ward?.label ?? ''} />
        </>
      ) : (
        <>
          <Field label="Tỉnh / thành phố">
            <Select
              name="province_name"
              required
              defaultValue={initial?.province_name ?? ''}
              onChange={(e) => setProvince({ value: '', label: e.target.value })}
            >
              <option value="">Chọn tỉnh / thành phố</option>
              {VN_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Phường / xã">
            <Input
              name="ward_name"
              required
              defaultValue={initial?.ward_name}
              placeholder="vd. Phường Bến Nghé"
            />
          </Field>
        </>
      )}

      <Field label="Số nhà, tên đường" className={ghn ? '' : 'sm:col-span-2'}>
        <Input
          name="detail"
          required
          autoComplete="street-address"
          defaultValue={initial?.detail}
        />
      </Field>
    </div>
  )
}
