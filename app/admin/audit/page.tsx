import type { Metadata } from 'next'
import { Suspense } from 'react'
import { formatDate } from '@/lib/format'
import { paramOne } from '@/lib/search-params'
import { createClient } from '@/lib/supabase/server'
import { PageTitle, Pager, Table, Tabs } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Nhật ký' }

const PAGE = 50
const ENTITIES = [
  ['', 'Tất cả'],
  ['orders', 'Đơn hàng'],
  ['listings', 'Tồn kho'],
  ['cards', 'Lá bài'],
  ['products', 'Sản phẩm'],
  ['graded_items', 'Thẻ grade'],
  ['coupons', 'Mã giảm giá'],
  ['staff', 'Nhân viên'],
] as const
const ACTION_LABEL: Record<string, string> = { insert: 'Thêm', update: 'Sửa', delete: 'Xóa' }

function DiffView({ diff }: { diff: unknown }) {
  if (!diff || typeof diff !== 'object') return null
  const entries = Object.entries(diff as Record<string, unknown>)
  return (
    <details>
      <summary className="cursor-pointer text-xs text-muted">{entries.length} trường</summary>
      <dl className="mt-1 space-y-0.5 font-mono text-[11px]">
        {entries.map(([k, v]) => (
          <div key={k} className="break-all">
            <dt className="inline text-muted">{k}: </dt>
            <dd className="inline">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}

async function Audit({ searchParams }: Pick<PageProps<'/admin/audit'>, 'searchParams'>) {
  const sp = await searchParams
  const entity = ENTITIES.find(([k]) => k === paramOne(sp.entity))?.[0] ?? ''
  const page = Math.max(1, Number(paramOne(sp.page)) || 1)
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('audit_log_page', {
    p_entity: entity || undefined,
    p_limit: PAGE + 1,
    p_offset: (page - 1) * PAGE,
  })
  if (error) throw error
  const href = (e: string, p?: number) =>
    `/admin/audit?${new URLSearchParams({ ...(e && { entity: e }), ...(p && p > 1 && { page: String(p) }) })}`
  return (
    <>
      <Tabs
        items={ENTITIES.map(([k, label]) => ({ href: href(k), label, active: k === entity }))}
      />
      <Table>
        <thead>
          <tr>
            <th>Lúc</th>
            <th>Người làm</th>
            <th>Thao tác</th>
            <th>Đối tượng</th>
            <th>Thay đổi</th>
          </tr>
        </thead>
        <tbody>
          {data.slice(0, PAGE).map((a) => (
            <tr key={a.id} className="align-top">
              <td className="whitespace-nowrap text-xs">{formatDate(a.created_at, true)}</td>
              <td className="text-xs">{a.actor_email ?? 'hệ thống'}</td>
              <td>{ACTION_LABEL[a.action] ?? a.action}</td>
              <td className="font-mono text-xs">
                {a.entity}
                <div className="text-muted">{a.entity_id?.slice(0, 8)}</div>
              </td>
              <td className="max-w-md">
                <DiffView diff={a.diff} />
              </td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center text-muted">
                Chưa có thao tác nào
              </td>
            </tr>
          )}
        </tbody>
      </Table>
      <Pager page={page} hasNext={data.length > PAGE} href={(p) => href(entity, p)} />
    </>
  )
}

export default function AuditPage({ searchParams }: PageProps<'/admin/audit'>) {
  return (
    <>
      <PageTitle title="Nhật ký thao tác" />
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <Audit searchParams={searchParams} />
      </Suspense>
    </>
  )
}
