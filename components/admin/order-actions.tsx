'use client'

import { useActionState, useState, useTransition } from 'react'
import { addShipment, confirmPayment, createGhnShipment, setOrderStatus } from '@/lib/actions/admin'
import type { ActionState } from '@/lib/errors'
import { ORDER_STATUS_LABEL } from '@/lib/format'
import type { OrderStatus, PaymentMethod } from '@/lib/types'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input, Select } from '@/components/ui/field'

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  confirmed: 'packing',
  paid: 'packing',
  packing: 'shipping',
  shipping: 'delivered',
}
const CANCELLABLE: OrderStatus[] = ['pending_payment', 'confirmed', 'packing']
const REFUNDABLE: OrderStatus[] = ['paid', 'packing', 'shipping', 'delivered']

export function OrderActions({
  orderId,
  status,
  paymentMethod,
  paid,
  ghnReady,
  hasShipment,
}: {
  orderId: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paid: boolean
  ghnReady: boolean
  hasShipment: boolean
}) {
  const [result, setResult] = useState<ActionState>(null)
  const [pending, start] = useTransition()
  const run = (fn: () => Promise<ActionState>) => start(async () => setResult(await fn()))
  const next = NEXT[status]
  const ask = (label: string) => {
    const reason = prompt(label)
    return reason?.trim() ? reason : null
  }

  return (
    <div className="space-y-3">
      {status === 'pending_payment' && paymentMethod === 'vietqr' && (
        <Button
          className="w-full"
          disabled={pending}
          onClick={() =>
            confirm('Đã kiểm tra tài khoản và nhận đủ tiền?') && run(() => confirmPayment(orderId))
          }
        >
          Xác nhận đã nhận chuyển khoản
        </Button>
      )}
      {next && (
        <Button
          className="w-full"
          variant="dark"
          disabled={pending}
          onClick={() => run(() => setOrderStatus(orderId, next))}
        >
          Chuyển sang “{ORDER_STATUS_LABEL[next]}”
        </Button>
      )}
      {ghnReady &&
        !hasShipment &&
        (status === 'packing' || status === 'confirmed' || status === 'paid') && (
          <Button
            className="w-full"
            variant="outline"
            disabled={pending}
            onClick={() => run(() => createGhnShipment(orderId))}
          >
            Tạo vận đơn GHN
          </Button>
        )}
      <div className="flex flex-wrap gap-2">
        {CANCELLABLE.includes(status) && !paid && (
          <Button
            size="sm"
            variant="danger"
            disabled={pending}
            onClick={() => {
              const reason = ask('Lý do hủy đơn (khách sẽ thấy):')
              if (reason) run(() => setOrderStatus(orderId, 'cancelled', reason))
            }}
          >
            Hủy đơn
          </Button>
        )}
        {REFUNDABLE.includes(status) && (
          <Button
            size="sm"
            variant="danger"
            disabled={pending}
            onClick={() => {
              const reason = ask('Lý do hoàn tiền (ghi vào lịch sử thanh toán):')
              if (reason) run(() => setOrderStatus(orderId, 'refunded', reason))
            }}
          >
            Hoàn tiền
          </Button>
        )}
      </div>
      {result && <Alert tone={result.ok ? 'ok' : 'error'}>{result.message}</Alert>}
    </div>
  )
}

export function ShipmentForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(addShipment.bind(null, orderId), null)
  return (
    <form action={action} className="space-y-2">
      <div className="grid grid-cols-[110px_1fr] gap-2">
        <Field label="Hãng">
          <Select name="carrier" defaultValue="ghn">
            <option value="ghn">GHN</option>
            <option value="ghtk">GHTK</option>
            <option value="viettelpost">Viettel Post</option>
            <option value="vnpost">VNPost</option>
            <option value="other">Khác</option>
          </Select>
        </Field>
        <Field label="Mã vận đơn">
          <Input name="tracking_code" required className="font-mono" />
        </Field>
      </div>
      {state && <Alert tone={state.ok ? 'ok' : 'error'}>{state.message}</Alert>}
      <Button size="sm" variant="outline" disabled={pending}>
        Lưu mã vận đơn
      </Button>
    </form>
  )
}
