'use client'

import { useActionState, useState, useTransition } from 'react'
import {
  addStaff,
  createCoupon,
  removeStaff,
  setStaffRole,
  toggleCoupon,
} from '@/lib/actions/admin'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input, Select } from '@/components/ui/field'

export function CouponForm() {
  const [state, action, pending] = useActionState(createCoupon, null)
  const [type, setType] = useState('percent')
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-4">
      <Field label="Mã">
        <Input name="code" required className="font-mono uppercase" placeholder="TET2027" />
      </Field>
      <Field label="Loại">
        <Select name="type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="percent">Giảm theo %</option>
          <option value="fixed">Giảm số tiền</option>
        </Select>
      </Field>
      <Field label={type === 'percent' ? 'Phần trăm' : 'Số tiền (₫)'}>
        <Input
          name="value"
          type="number"
          min={1}
          max={type === 'percent' ? 100 : undefined}
          required
        />
      </Field>
      <Field label="Giảm tối đa (₫)" hint="Bỏ trống nếu không giới hạn">
        <Input name="max_discount" type="number" min={0} disabled={type === 'fixed'} />
      </Field>
      <Field label="Đơn tối thiểu (₫)">
        <Input name="min_total" type="number" min={0} defaultValue={0} />
      </Field>
      <Field label="Số lượt dùng tối đa">
        <Input name="max_uses" type="number" min={1} />
      </Field>
      <Field label="Bắt đầu">
        <Input name="starts_at" type="date" />
      </Field>
      <Field label="Kết thúc">
        <Input name="ends_at" type="date" />
      </Field>
      <div className="space-y-2 sm:col-span-4">
        {state && <Alert tone={state.ok ? 'ok' : 'error'}>{state.message}</Alert>}
        <Button disabled={pending}>Tạo mã</Button>
      </div>
    </form>
  )
}

export function CouponToggle({ id, active }: { id: string; active: boolean }) {
  const [pending, start] = useTransition()
  return (
    <Button
      size="sm"
      variant={active ? 'outline' : 'dark'}
      disabled={pending}
      onClick={() => start(() => toggleCoupon(id, !active))}
    >
      {active ? 'Tắt' : 'Bật'}
    </Button>
  )
}

export function StaffForm() {
  const [state, action, pending] = useActionState(addStaff, null)
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <Field label="Email tài khoản" className="min-w-64 flex-1">
        <Input name="email" type="email" required />
      </Field>
      <Field label="Quyền">
        <Select name="role" defaultValue="staff">
          <option value="staff">Nhân viên</option>
          <option value="admin">Quản trị</option>
        </Select>
      </Field>
      <Button disabled={pending}>Cấp quyền</Button>
      {state && (
        <Alert tone={state.ok ? 'ok' : 'error'} className="w-full">
          {state.message}
        </Alert>
      )}
    </form>
  )
}

export function StaffRowActions({
  userId,
  role,
  self,
}: {
  userId: string
  role: 'admin' | 'staff'
  self: boolean
}) {
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  if (self) return <span className="text-xs text-muted">Bạn</span>
  return (
    <div className="flex items-center gap-2">
      <Select
        defaultValue={role}
        disabled={pending}
        className="h-8 w-32 text-sm"
        aria-label="Quyền"
        onChange={(e) =>
          start(async () => {
            const r = await setStaffRole(userId, e.target.value as 'admin' | 'staff')
            setError(r.ok ? null : (r.message ?? null))
          })
        }
      >
        <option value="staff">Nhân viên</option>
        <option value="admin">Quản trị</option>
      </Select>
      <Button
        size="sm"
        variant="danger"
        disabled={pending}
        onClick={() =>
          confirm('Thu hồi quyền truy cập quản trị của người này?') &&
          start(async () => {
            const r = await removeStaff(userId)
            setError(r.ok ? null : (r.message ?? null))
          })
        }
      >
        Thu hồi
      </Button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  )
}
