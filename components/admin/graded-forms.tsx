'use client'

import { useActionState, useEffect, useState } from 'react'
import { createGraded, updateGraded } from '@/lib/actions/admin'
import { cn } from '@/lib/cn'
import { GRADERS, LANGUAGE_LABEL, LANGUAGES } from '@/lib/format'
import type { Suggestion } from '@/lib/types'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Textarea } from '@/components/ui/field'

/** Ô chọn lá bài: gõ tên để gợi ý, giá trị gửi đi là slug lá bài. */
function CardPicker() {
  const [q, setQ] = useState('')
  const [options, setOptions] = useState<Suggestion[]>([])
  useEffect(() => {
    if (q.length < 2) return
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: Suggestion[]) => setOptions(d.filter((s) => s.type === 'card')))
        .catch(() => {})
    }, 200)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [q])
  return (
    <Field label="Lá bài" hint="Gõ tên rồi chọn từ gợi ý">
      <Input
        name="card_slug"
        list="card-options"
        required
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      <datalist id="card-options">
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.name} · {o.meta}
          </option>
        ))}
      </datalist>
    </Field>
  )
}

export function GradedForm() {
  const [state, action, pending] = useActionState(createGraded, null)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-3">
      <div className="sm:col-span-3">
        <CardPicker />
      </div>
      <Field label="Hãng chấm">
        <Select name="grader">
          {GRADERS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </Select>
      </Field>
      <Field label="Điểm">
        <Input name="grade" type="number" min={1} max={10} step={0.5} required defaultValue={10} />
      </Field>
      <Field label="Số chứng nhận (cert)">
        <Input name="cert_number" required className="font-mono" />
      </Field>
      <Field label="Ngôn ngữ">
        <Select name="language" defaultValue="EN">
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {LANGUAGE_LABEL[l]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Giá (₫)">
        <Input name="price" type="number" min={0} step={10000} required />
      </Field>
      <Field label="Trạng thái">
        <Select name="status" defaultValue="available">
          <option value="available">Đăng bán ngay</option>
          <option value="draft">Nháp</option>
        </Select>
      </Field>
      <Field label="Ảnh mặt trước">
        <Input name="front_image" type="file" accept="image/*" className="py-2" />
      </Field>
      <Field label="Ảnh mặt sau">
        <Input name="back_image" type="file" accept="image/*" className="py-2" />
      </Field>
      <Field label="Ghi chú" className="sm:col-span-3">
        <Textarea name="note" rows={2} placeholder="vd. Góc trên trái có vết nhỏ trên vỏ slab" />
      </Field>
      <div className="space-y-2 sm:col-span-3">
        {state && <Alert tone={state.ok ? 'ok' : 'error'}>{state.message}</Alert>}
        <Button disabled={pending}>{pending ? 'Đang lưu…' : 'Thêm thẻ grade'}</Button>
      </div>
    </form>
  )
}

export function GradedRowEdit({
  id,
  price,
  status,
}: {
  id: string
  price: number
  status: string
}) {
  const [state, action, pending] = useActionState(updateGraded.bind(null, id), null)
  const locked = status === 'reserved'
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input
        name="price"
        type="number"
        min={0}
        step={10000}
        defaultValue={price}
        disabled={locked}
        aria-label="Giá"
        className="h-8 w-32 border border-grid bg-white px-2 text-sm tabular-nums"
      />
      <select
        name="status"
        defaultValue={status}
        disabled={locked}
        aria-label="Trạng thái"
        className="h-8 border border-grid bg-white px-2 text-sm"
      >
        <option value="available">Đang bán</option>
        <option value="draft">Nháp</option>
        <option value="sold">Đã bán</option>
        {locked && <option value="reserved">Đang giữ</option>}
      </select>
      <button
        disabled={pending || locked}
        className="h-8 border border-ink px-3 text-xs font-semibold hover:bg-ink hover:text-white disabled:opacity-40"
      >
        Lưu
      </button>
      {state && (
        <span className={cn('text-xs', state.ok ? 'text-ok' : 'text-danger')}>{state.message}</span>
      )}
    </form>
  )
}
