import type { Metadata } from 'next'
import { Suspense } from 'react'
import { certLookupUrl } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import { GradedForm, GradedRowEdit } from '@/components/admin/graded-forms'
import { PageTitle, Table } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Thẻ grade' }

async function GradedList() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('graded_items')
    .select(
      'id, grader, grade, cert_number, language, price, status, front_image_url, cards(name, number, sets(code))',
    )
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (
    <Table>
      <thead>
        <tr>
          <th>Lá bài</th>
          <th>Điểm</th>
          <th>Cert</th>
          <th>Ảnh</th>
          <th>Giá và trạng thái</th>
        </tr>
      </thead>
      <tbody>
        {data.map((g) => (
          <tr key={g.id}>
            <td>
              <span className="font-medium">{g.cards?.name}</span>
              <div className="font-mono text-[11px] text-muted">
                {g.cards?.sets?.code} · {g.cards?.number} · {g.language}
              </div>
            </td>
            <td className="whitespace-nowrap font-semibold">
              {g.grader} {g.grade}
            </td>
            <td>
              <a
                href={certLookupUrl(g.grader, g.cert_number)}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs underline"
              >
                {g.cert_number}
              </a>
            </td>
            <td className="text-xs">
              {g.front_image_url ? '✓' : <span className="text-danger">thiếu</span>}
            </td>
            <td>
              <GradedRowEdit id={g.id} price={g.price} status={g.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

export default function GradedAdminPage() {
  return (
    <>
      <PageTitle title="Thẻ đã chấm điểm" />
      <details className="mb-6 border border-ink bg-white" open>
        <summary className="cursor-pointer px-4 py-3 font-semibold">+ Thêm thẻ grade</summary>
        <div className="border-t border-grid p-4">
          <GradedForm />
        </div>
      </details>
      <Suspense fallback={<div className="h-64 animate-pulse bg-paper" />}>
        <GradedList />
      </Suspense>
    </>
  )
}
