'use client'

import { useActionState, useState, useTransition } from 'react'
import {
  cancelOrder,
  deleteAddress,
  saveAddress,
  setDefaultAddress,
  updateProfile,
} from '@/lib/actions/account'
import { AddressFields, type SavedAddress } from '@/components/checkout/address-fields'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'

export function ProfileForm({
  fullName,
  phone,
  email,
}: {
  fullName: string
  phone: string
  email: string | null
}) {
  const [state, action, pending] = useActionState(updateProfile, null)
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Họ tên">
        <Input name="full_name" defaultValue={fullName} required />
      </Field>
      <Field label="Số điện thoại">
        <Input name="phone" defaultValue={phone} inputMode="tel" />
      </Field>
      <Field label="Email" className="sm:col-span-2">
        <Input value={email ?? '—'} disabled readOnly />
      </Field>
      {state && (
        <Alert tone={state.ok ? 'ok' : 'error'} className="sm:col-span-2">
          {state.message}
        </Alert>
      )}
      <div className="sm:col-span-2">
        <Button disabled={pending}>{pending ? 'Đang lưu…' : 'Lưu thông tin'}</Button>
      </div>
    </form>
  )
}

export function AddressForm({
  ghn,
  address,
  onDone,
}: {
  ghn: boolean
  address?: SavedAddress
  onDone?: () => void
}) {
  const [state, action, pending] = useActionState(
    async (prev: Parameters<typeof saveAddress>[0], fd: FormData) => {
      const res = await saveAddress(prev, fd)
      if (res?.ok) onDone?.()
      return res
    },
    null,
  )
  return (
    <form action={action} className="space-y-4">
      {address && <input type="hidden" name="id" value={address.id} />}
      <AddressFields ghn={ghn} initial={address} />
      {state && !state.ok && <Alert tone="error">{state.message}</Alert>}
      <Button disabled={pending}>{pending ? 'Đang lưu…' : 'Lưu địa chỉ'}</Button>
    </form>
  )
}

export function AddressCard({ ghn, address }: { ghn: boolean; address: SavedAddress }) {
  const [editing, setEditing] = useState(false)
  const [pending, start] = useTransition()
  return (
    <li className="border border-ink bg-white p-4">
      {editing ? (
        <AddressForm ghn={ghn} address={address} onDone={() => setEditing(false)} />
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold">
              {address.full_name} · <span className="font-mono text-sm">{address.phone}</span>
            </p>
            {address.is_default && (
              <span className="bg-ink px-2 py-0.5 font-mono text-[10px] uppercase text-white">
                Mặc định
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">
            {[address.detail, address.ward_name, address.district_name, address.province_name]
              .filter(Boolean)
              .join(', ')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              Sửa
            </Button>
            {!address.is_default && (
              <Button
                size="sm"
                variant="ghost"
                disabled={pending}
                onClick={() => start(() => setDefaultAddress(address.id))}
              >
                Đặt mặc định
              </Button>
            )}
            <Button
              size="sm"
              variant="danger"
              disabled={pending}
              onClick={() => confirm('Xóa địa chỉ này?') && start(() => deleteAddress(address.id))}
            >
              Xóa
            </Button>
          </div>
        </>
      )}
    </li>
  )
}

export function NewAddress({ ghn }: { ghn: boolean }) {
  const [open, setOpen] = useState(false)
  if (!open)
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        + Thêm địa chỉ
      </Button>
    )
  return (
    <div className="border border-ink bg-white p-4">
      <AddressForm ghn={ghn} onDone={() => setOpen(false)} />
    </div>
  )
}

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  return (
    <div className="space-y-2">
      <Button
        variant="danger"
        disabled={pending}
        onClick={() =>
          confirm('Hủy đơn này? Hàng sẽ được trả lại kho.') &&
          start(async () => {
            const res = await cancelOrder(orderId)
            if (res && !res.ok) setError(res.message ?? null)
          })
        }
      >
        {pending ? 'Đang hủy…' : 'Hủy đơn'}
      </Button>
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
