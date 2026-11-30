'use client';

import { useActionState, useEffect, useRef } from 'react';
import { changePasswordAction } from '@/server/actions/settings';
import { initialActionState } from '@/lib/action-state';
import { LIMITS } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { FormMessage, TextField } from '@/components/ui/field';

export function PasswordForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state.fieldErrors;

  // Clear the password fields once the change succeeds.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="mt-6 space-y-5">
      <FormMessage ok={state.ok} message={state.message} />
      <TextField
        label="รหัสผ่านปัจจุบัน"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
        error={errors?.currentPassword}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="รหัสผ่านใหม่"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={LIMITS.passwordMin}
          required
          error={errors?.newPassword}
          hint={`อย่างน้อย ${LIMITS.passwordMin} ตัวอักษร`}
        />
        <TextField
          label="ยืนยันรหัสผ่านใหม่"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          error={errors?.confirmPassword}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant="ink" loading={isPending}>
          {isPending ? 'กำลังเปลี่ยน…' : 'เปลี่ยนรหัสผ่าน'}
        </Button>
      </div>
    </form>
  );
}
