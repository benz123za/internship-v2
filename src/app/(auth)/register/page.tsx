import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/server/session';
import { safeNextPath } from '@/lib/safe-redirect';
import { RegisterForm } from './register-form';

export const metadata: Metadata = { title: 'สมัครสมาชิก' };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(Array.isArray(rawNext) ? rawNext[0] : rawNext);

  if (await getCurrentUser()) redirect(next ?? '/');

  return (
    <>
      <p className="eyebrow">เริ่มต้นใช้งาน</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">สร้างบัญชี Artlume</h1>
      <p className="mt-2 text-muted">ใช้เวลาไม่ถึงนาที แล้วเริ่มลงผลงานแรกของคุณได้เลย</p>
      <RegisterForm next={next} />
    </>
  );
}
