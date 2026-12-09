import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getMyOrders } from '@/lib/orders'
import { OrderList } from '@/components/account/order-list'

export const metadata: Metadata = { title: 'Đơn hàng của tôi', robots: { index: false } }

async function Orders() {
  return <OrderList orders={await getMyOrders()} />
}

export default function OrdersPage() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Đơn hàng</h1>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <Orders />
      </Suspense>
    </>
  )
}
