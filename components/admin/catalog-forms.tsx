'use client'

import { useActionState } from 'react'
import { addListing, createSet, importPokemonSet, saveCard, saveProduct } from '@/lib/actions/admin'
import { CONDITIONS, FINISH_LABEL, FINISHES, LANGUAGE_LABEL, LANGUAGES } from '@/lib/format'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Textarea } from '@/components/ui/field'

type Opt = { id: string; label: string }
type ActionResult = { ok: boolean; message?: string } | null

function Result({ state }: { state: ActionResult }) {
  return state ? <Alert tone={state.ok ? 'ok' : 'error'}>{state.message}</Alert> : null
}

export function CardForm({
  sets,
  card,
}: {
  sets: Opt[]
  card?: {
    id: string
    set_id: string
    number: string
    name: string
    rarity: string | null
    image_url: string | null
  }
}) {
  const [state, action, pending] = useActionState(saveCard.bind(null, card?.id ?? null), null)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <Field label="Set">
        <Select name="set_id" defaultValue={card?.set_id ?? ''} required disabled={Boolean(card)}>
          <option value="" disabled>
            Chọn set
          </option>
          {sets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </Select>
        {card && <input type="hidden" name="set_id" value={card.set_id} />}
      </Field>
      <Field label="Số thứ tự trong set" hint="vd. 238/191 hoặc OP09-119">
        <Input
          name="number"
          defaultValue={card?.number}
          required
          className="font-mono"
          readOnly={Boolean(card)}
        />
      </Field>
      <Field label="Tên lá bài">
        <Input name="name" defaultValue={card?.name} required readOnly={Boolean(card)} />
      </Field>
      <Field label="Độ hiếm">
        <Input
          name="rarity"
          defaultValue={card?.rarity ?? ''}
          placeholder="vd. Special Illustration Rare"
        />
      </Field>
      <Field label="Link ảnh" hint="Hoặc tải ảnh lên bên cạnh">
        <Input name="image_url" type="url" defaultValue={card?.image_url ?? ''} />
      </Field>
      <Field label="Tải ảnh (≤ 5 MB)">
        <Input name="image" type="file" accept="image/*" className="py-2" />
      </Field>
      <div className="space-y-2 sm:col-span-2">
        <Result state={state} />
        <Button disabled={pending}>
          {pending ? 'Đang lưu…' : card ? 'Lưu lá bài' : 'Tạo lá bài'}
        </Button>
      </div>
    </form>
  )
}

export function ProductForm({
  games,
  sets,
  product,
}: {
  games: Opt[]
  sets: Opt[]
  product?: {
    id: string
    kind: 'sealed' | 'accessory'
    game_id: string | null
    set_id: string | null
    name: string
    description: string | null
    image_url: string | null
  }
}) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), null)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <Field label="Loại">
        <Select name="kind" defaultValue={product?.kind ?? 'sealed'}>
          <option value="sealed">Nguyên seal (booster, box, ETB)</option>
          <option value="accessory">Phụ kiện (sleeve, binder, toploader)</option>
        </Select>
      </Field>
      <Field label="Tên sản phẩm">
        <Input name="name" defaultValue={product?.name} required />
      </Field>
      <Field label="Game">
        <Select name="game_id" defaultValue={product?.game_id ?? ''}>
          <option value="">Không thuộc game nào</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Set">
        <Select name="set_id" defaultValue={product?.set_id ?? ''}>
          <option value="">—</option>
          {sets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Mô tả" className="sm:col-span-2">
        <Textarea name="description" rows={3} defaultValue={product?.description ?? ''} />
      </Field>
      <Field label="Link ảnh">
        <Input name="image_url" type="url" defaultValue={product?.image_url ?? ''} />
      </Field>
      <Field label="Tải ảnh (≤ 5 MB)">
        <Input name="image" type="file" accept="image/*" className="py-2" />
      </Field>
      <div className="space-y-2 sm:col-span-2">
        <Result state={state} />
        <Button disabled={pending}>
          {pending ? 'Đang lưu…' : product ? 'Lưu sản phẩm' : 'Tạo sản phẩm'}
        </Button>
      </div>
    </form>
  )
}

export function SetForm({ games }: { games: Opt[] }) {
  const [state, action, pending] = useActionState(createSet, null)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-4 sm:items-end">
      <Field label="Game">
        <Select name="game_id" required defaultValue="">
          <option value="" disabled>
            Chọn game
          </option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Mã set">
        <Input name="code" required placeholder="SV09" className="font-mono uppercase" />
      </Field>
      <Field label="Tên set">
        <Input name="name" required />
      </Field>
      <Field label="Ngày phát hành">
        <Input name="release_date" type="date" />
      </Field>
      <div className="space-y-2 sm:col-span-4">
        <Result state={state} />
        <Button disabled={pending} variant="dark">
          Tạo set
        </Button>
      </div>
    </form>
  )
}

export function PokemonImportForm() {
  const [state, action, pending] = useActionState(importPokemonSet, null)
  return (
    <form action={action} className="space-y-3">
      <div className="flex gap-2">
        <Input
          name="set_id"
          required
          placeholder="Mã set trên pokemontcg.io, vd. sv8"
          className="max-w-60 font-mono"
        />
        <Button disabled={pending} variant="dark">
          {pending ? 'Đang nhập…' : 'Nhập set'}
        </Button>
      </div>
      <Result state={state} />
    </form>
  )
}

export function AddListingForm({
  target,
  kind,
}: {
  target: { cardId?: string; productId?: string }
  kind: 'card' | 'product'
}) {
  const [state, action, pending] = useActionState(addListing.bind(null, target), null)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-4 lg:grid-cols-7 lg:items-end">
      {kind === 'card' && (
        <>
          <Field label="Tình trạng">
            <Select name="condition" defaultValue="NM">
              {CONDITIONS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Finish">
            <Select name="finish" defaultValue="normal">
              {FINISHES.map((f) => (
                <option key={f} value={f}>
                  {FINISH_LABEL[f]}
                </option>
              ))}
            </Select>
          </Field>
        </>
      )}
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
        <Input name="price" type="number" min={0} step={1000} required />
      </Field>
      <Field label="Tồn kho">
        <Input name="stock" type="number" min={0} required defaultValue={1} />
      </Field>
      <Field label="SKU">
        <Input name="sku" className="font-mono" />
      </Field>
      {kind === 'card' && (
        <label className="flex h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="first_edition" /> 1st Edition
        </label>
      )}
      <div className="space-y-2 sm:col-span-4 lg:col-span-7">
        <Result state={state} />
        <Button disabled={pending} variant="outline">
          Thêm phiên bản
        </Button>
      </div>
    </form>
  )
}
