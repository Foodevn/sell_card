'use client'

import { useActionState, useState } from 'react'
import {
  sendPhoneOtp,
  signInWithGoogle,
  signInWithPassword,
  signUp,
  verifyPhoneOtp,
} from '@/lib/actions/auth'
import { cn } from '@/lib/cn'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'

type Tab = 'login' | 'signup' | 'phone'

export function LoginForms({ next, googleEnabled }: { next: string; googleEnabled: boolean }) {
  const [tab, setTab] = useState<Tab>('login')
  return (
    <div className="border border-ink bg-white">
      <div role="tablist" className="grid grid-cols-3 border-b border-ink">
        {(
          [
            ['login', 'Đăng nhập'],
            ['signup', 'Đăng ký'],
            ['phone', 'Số điện thoại'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              'h-12 border-r border-ink text-sm font-semibold last:border-r-0',
              tab === key ? 'bg-ink text-white' : 'hover:bg-paper',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="p-6">
        {tab === 'login' && <PasswordForm next={next} />}
        {tab === 'signup' && <SignupForm next={next} />}
        {tab === 'phone' && <PhoneForm next={next} />}
        {googleEnabled && (
          <form action={signInWithGoogle} className="mt-6 border-t border-grid pt-6">
            <input type="hidden" name="next" value={next} />
            <Button variant="outline" className="w-full">
              Tiếp tục với Google
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

function PasswordForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signInWithPassword, null)
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Email">
        <Input name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="Mật khẩu">
        <Input name="password" type="password" required autoComplete="current-password" />
      </Field>
      {state && <Alert tone={state.ok ? 'ok' : 'error'}>{state.message}</Alert>}
      <Button className="w-full" disabled={pending}>
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </Button>
    </form>
  )
}

function SignupForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signUp, null)
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Họ tên">
        <Input name="full_name" required autoComplete="name" />
      </Field>
      <Field label="Email">
        <Input name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="Mật khẩu" hint="Tối thiểu 6 ký tự">
        <Input name="password" type="password" required minLength={6} autoComplete="new-password" />
      </Field>
      {state && <Alert tone={state.ok ? 'ok' : 'error'}>{state.message}</Alert>}
      <Button className="w-full" disabled={pending}>
        {pending ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
      </Button>
    </form>
  )
}

function PhoneForm({ next }: { next: string }) {
  const [phone, setPhone] = useState('')
  const [sent, sendAction, sending] = useActionState(sendPhoneOtp, null)
  const [verified, verifyAction, verifying] = useActionState(verifyPhoneOtp, null)
  return (
    <div className="space-y-4">
      <form action={sendAction} className="space-y-4">
        <Field label="Số điện thoại">
          <Input
            name="phone"
            inputMode="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xx xxx xxx"
          />
        </Field>
        {sent && <Alert tone={sent.ok ? 'ok' : 'error'}>{sent.message}</Alert>}
        <Button variant={sent?.ok ? 'outline' : 'primary'} className="w-full" disabled={sending}>
          {sending ? 'Đang gửi…' : sent?.ok ? 'Gửi lại mã' : 'Gửi mã OTP'}
        </Button>
      </form>
      {sent?.ok && (
        <form action={verifyAction} className="space-y-4 border-t border-grid pt-4">
          <input type="hidden" name="phone" value={phone} />
          <input type="hidden" name="next" value={next} />
          <Field label="Mã OTP (6 số)">
            <Input
              name="token"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
            />
          </Field>
          {verified && <Alert tone={verified.ok ? 'ok' : 'error'}>{verified.message}</Alert>}
          <Button className="w-full" disabled={verifying}>
            {verifying ? 'Đang xác minh…' : 'Đăng nhập'}
          </Button>
        </form>
      )}
    </div>
  )
}
