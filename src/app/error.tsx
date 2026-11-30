'use client';

import { useEffect } from 'react';
import { Button, LinkButton } from '@/components/ui/button';

type Props = { error: Error & { digest?: string }; reset: () => void };

export default function ErrorPage({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <div aria-hidden className="grid size-16 place-items-center rounded-full bg-danger/10 font-display text-3xl text-danger">
        !
      </div>
      <h1 className="mt-6 font-display text-3xl font-semibold">เกิดข้อผิดพลาดบางอย่าง</h1>
      <p className="mt-2 max-w-md text-muted">ขออภัย ระบบทำงานไม่สำเร็จในตอนนี้ ลองใหม่อีกครั้งหรือกลับไปหน้าแรก</p>
      {error.digest && <p className="mt-2 text-xs text-muted">รหัสอ้างอิง: {error.digest}</p>}
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>ลองอีกครั้ง</Button>
        <LinkButton href="/" variant="outline">
          กลับหน้าแรก
        </LinkButton>
      </div>
    </div>
  );
}
