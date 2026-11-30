'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction } from '@/server/actions/auth';
import { initialActionState } from '@/lib/action-state';
import { Button } from '@/components/ui/button';
import { FormMessage, TextField } from '@/components/ui/field';

export function LoginForm({ next }: { next: string | null }) {
  const [state, formAction, isPending] = useActionState(loginAction, initialActionState);
  const registerHref = next ? `/register?next=${encodeURIComponent(next)}` : '/register';

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <FormMessage ok={state.ok} message={state.fieldErrors ? undefined : state.message} />

      <TextField
        label="ชื่อผู้ใช้หรืออีเมล"
        name="identifier"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        error={state.fieldErrors?.identifier}
      />
      <TextField
        label="รหัสผ่าน"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />

      <Button type="submit" size="lg" className="w-full" loading={isPending}>
        {isPending ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
      </Button>

      <p className="text-center text-sm text-muted">
        ยังไม่มีบัญชี?{' '}
        <Link href={registerHref} className="font-semibold text-ink underline-offset-4 hover:text-lume hover:underline">
          สมัครสมาชิก
        </Link>
      </p>
    </form>
  );
}
