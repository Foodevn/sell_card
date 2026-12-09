'use client'

import Script from 'next/script'
import { useActionState, useEffect, useState, useTransition } from 'react'
import { placeOrder, previewCoupon, quoteShipping } from '@/lib/actions/checkout'
import { cn } from '@/lib/cn'
import { formatVND, PAYMENT_METHOD_LABEL } from '@/lib/format'
import type { PaymentMethod } from '@/lib/types'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/field'
import { AddressFields, type SavedAddress } from './address-fields'

const METHOD_HINT: Partial<Record<PaymentMethod, string>> = {
  cod: 'Trả tiền mặt khi nhận hàng.',
  vietqr: 'Quét mã QR bằng app ngân hàng. Đơn giữ 30 phút chờ chuyển khoản.',
  vnpay: 'Thẻ ATM, Visa/Master, QR qua cổng VNPay.',
}

export function CheckoutForm({
  subtotal,
  methods,
  ghn,
  addresses,
  email,
  isMember,
  turnstileSiteKey,
}: {
  subtotal: number
  methods: PaymentMethod[]
  ghn: boolean
  addresses: SavedAddress[]
  email: string | null
  isMember: boolean
  turnstileSiteKey: string
}) {
  const [state, action, pending] = useActionState(placeOrder, null)
  const [method, setMethod] = useState<PaymentMethod>(methods[0])
  const [addressId, setAddressId] = useState(
    addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? 'new',
  )
  const selected = addresses.find((a) => a.id === addressId)
  const [loc, setLoc] = useState<{ districtId?: number; wardCode?: string }>({})
  const [ship, setShip] = useState<{ fee: number; source: string } | null>(null)
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState<{ code: string; amount: number } | null>(null)
  const [couponMsg, setCouponMsg] = useState<string | null>(null)
  const [checking, startCheck] = useTransition()

  useEffect(() => {
    let alive = true
    quoteShipping({ districtId: loc.districtId, wardCode: loc.wardCode }).then(
      (r) => alive && setShip(r),
    )
    return () => {
      alive = false
    }
  }, [loc.districtId, loc.wardCode])

  const total = Math.max(0, subtotal - (discount?.amount ?? 0)) + (ship?.fee ?? 0)

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-8">
        <section>
          <h2 className="mb-4 flex items-baseline gap-3 border-b border-ink pb-2 text-lg font-bold">
            <span className="font-mono text-xs font-normal text-muted">01 /</span> Địa chỉ nhận hàng
          </h2>
          {addresses.length > 0 && (
            <div className="mb-4 space-y-2">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={cn(
                    'flex cursor-pointer gap-3 border p-3 text-sm',
                    addressId === a.id ? 'border-ink bg-white' : 'border-grid',
                  )}
                >
                  <input
                    type="radio"
                    name="_address"
                    checked={addressId === a.id}
                    onChange={() => setAddressId(a.id)}
                  />
                  <span>
                    <b>{a.full_name}</b> · {a.phone}
                    <br />
                    <span className="text-muted">
                      {[a.detail, a.ward_name, a.district_name, a.province_name]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </span>
                </label>
              ))}
              <label
                className={cn(
                  'flex cursor-pointer gap-3 border p-3 text-sm',
                  addressId === 'new' ? 'border-ink bg-white' : 'border-grid',
                )}
              >
                <input
                  type="radio"
                  name="_address"
                  checked={addressId === 'new'}
                  onChange={() => setAddressId('new')}
                />
                Địa chỉ khác
              </label>
            </div>
          )}
          <AddressFields key={addressId} ghn={ghn} initial={selected} onLocationChange={setLoc} />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Email nhận xác nhận đơn" hint={isMember ? undefined : 'Không bắt buộc'}>
              <Input name="email" type="email" autoComplete="email" defaultValue={email ?? ''} />
            </Field>
            {isMember && addressId === 'new' && (
              <label className="flex items-center gap-2 self-end pb-3 text-sm">
                <input type="checkbox" name="save_address" defaultChecked /> Lưu vào sổ địa chỉ
              </label>
            )}
          </div>
          <Field label="Ghi chú cho shop" className="mt-4">
            <Textarea name="note" rows={2} placeholder="vd. Gọi trước khi giao" />
          </Field>
        </section>

        <section>
          <h2 className="mb-4 flex items-baseline gap-3 border-b border-ink pb-2 text-lg font-bold">
            <span className="font-mono text-xs font-normal text-muted">02 /</span> Thanh toán
          </h2>
          <div className="space-y-2">
            {methods.map((m) => (
              <label
                key={m}
                className={cn(
                  'flex cursor-pointer gap-3 border p-4',
                  method === m ? 'border-ink bg-white' : 'border-grid',
                )}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value={m}
                  checked={method === m}
                  onChange={() => setMethod(m)}
                />
                <span>
                  <span className="font-semibold">{PAYMENT_METHOD_LABEL[m]}</span>
                  <span className="block text-sm text-muted">{METHOD_HINT[m]}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit border border-ink bg-white p-5 lg:sticky lg:top-32">
        <p className="font-mono text-xs uppercase tracking-wider text-muted">Đơn hàng</p>
        <div className="mt-3 flex gap-2">
          <Input
            name="coupon_code"
            value={coupon}
            onChange={(e) => {
              setCoupon(e.target.value.toUpperCase())
              setDiscount(null)
              setCouponMsg(null)
            }}
            placeholder="Mã giảm giá"
            aria-label="Mã giảm giá"
            className="h-10"
          />
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={checking || !coupon}
            onClick={() =>
              startCheck(async () => {
                const r = await previewCoupon(coupon)
                if (r.ok) {
                  setDiscount({ code: coupon, amount: r.discount ?? 0 })
                  setCouponMsg(null)
                } else {
                  setDiscount(null)
                  setCouponMsg(r.message ?? null)
                }
              })
            }
          >
            Áp dụng
          </Button>
        </div>
        {couponMsg && <p className="mt-1 text-xs text-danger">{couponMsg}</p>}
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Tạm tính</dt>
            <dd>{formatVND(subtotal)}</dd>
          </div>
          {discount && (
            <div className="flex justify-between text-ok">
              <dt>Giảm giá ({discount.code})</dt>
              <dd>−{formatVND(discount.amount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Phí vận chuyển{ship?.source === 'ghn' ? ' (GHN)' : ''}</dt>
            <dd>{ship ? formatVND(ship.fee) : '…'}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-end justify-between border-t border-ink pt-4">
          <span className="font-semibold">Tổng thanh toán</span>
          <span className="text-2xl font-bold">{formatVND(total)}</span>
        </div>

        {turnstileSiteKey && (
          <>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
            <div className="cf-turnstile mt-4" data-sitekey={turnstileSiteKey} />
          </>
        )}

        {state && !state.ok && (
          <Alert tone="error" className="mt-4">
            {state.message}
          </Alert>
        )}
        <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending}>
          {pending ? 'Đang đặt hàng…' : method === 'vnpay' ? 'Thanh toán qua VNPay' : 'Đặt hàng'}
        </Button>
        <p className="mt-3 text-xs text-muted">
          Bấm đặt hàng là bạn đồng ý với chính sách đổi trả và vận chuyển của shop.
        </p>
      </aside>
    </form>
  )
}
