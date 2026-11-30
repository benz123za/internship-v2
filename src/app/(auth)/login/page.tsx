import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/server/session';
import { safeNextPath } from '@/lib/safe-redirect';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'เข้าสู่ระบบ' };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(Array.isArray(rawNext) ? rawNext[0] : rawNext);

  if (await getCurrentUser()) redirect(next ?? '/');

  return (
    <>
      <p className="eyebrow">ยินดีต้อนรับกลับ</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">เข้าสู่ระบบ</h1>
      <p className="mt-2 text-muted">กลับมาดูผลงานใหม่จากนักวาดที่คุณติดตาม</p>
      <LoginForm next={next} />
    </>
  );
}
