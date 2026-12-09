import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'

/** Form GET: không cần JavaScript, kết quả hiện trên /track. */
export function TrackForm({ code = '', phone = '' }: { code?: string; phone?: string }) {
  return (
    <form
      action="/track"
      className="grid gap-4 border border-ink bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
    >
      <Field label="Mã đơn">
        <Input
          name="code"
          defaultValue={code}
          placeholder="CV-261209-00001"
          required
          className="font-mono uppercase"
        />
      </Field>
      <Field label="Số điện thoại nhận hàng">
        <Input name="phone" defaultValue={phone} inputMode="tel" required />
      </Field>
      <Button variant="dark">Tra cứu</Button>
    </form>
  )
}
