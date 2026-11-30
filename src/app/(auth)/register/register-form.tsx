'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { registerAction } from '@/server/actions/auth';
import { initialActionState } from '@/lib/action-state';
import { LIMITS } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { FormMessage, TextField } from '@/components/ui/field';

export function RegisterForm({ next }: { next: string | null }) {
  const [state, formAction, isPending] = useActionState(registerAction, initialActionState);
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : '/login';
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <FormMessage ok={state.ok} message={errors ? undefined : state.message} />

      <TextField
        label="ชื่อผู้ใช้"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        minLength={LIMITS.usernameMin}
        maxLength={LIMITS.usernameMax}
        required
        error={errors?.username}
        hint={`${LIMITS.usernameMin}–${LIMITS.usernameMax} ตัวอักษร ใช้ได้เฉพาะ a-z, 0-9, _ และ .`}
      />
      <TextField
        label="อีเมล"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors?.email}
      />
      <TextField
        label="รหัสผ่าน"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={LIMITS.passwordMin}
        maxLength={LIMITS.passwordMax}
        required
        error={errors?.password}
        hint={`อย่างน้อย ${LIMITS.passwordMin} ตัวอักษร`}
      />

      <Button type="submit" size="lg" className="w-full" loading={isPending}>
        {isPending ? 'กำลังสร้างบัญชี…' : 'สมัครสมาชิก'}
      </Button>

      <p className="text-center text-sm text-muted">
        มีบัญชีอยู่แล้ว?{' '}
        <Link href={loginHref} className="font-semibold text-ink underline-offset-4 hover:text-lume hover:underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </form>
  );
}
