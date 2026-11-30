import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireUser } from '@/server/session';
import { getAccount } from '@/server/queries/users';
import { ProfileForm } from './profile-form';
import { PasswordForm } from './password-form';

export const metadata: Metadata = { title: 'ตั้งค่า' };

export default async function SettingsPage() {
  const user = await requireUser('/settings');
  const account = await getAccount(user.id);
  if (!account) notFound();

  return (
    <div className="container-page max-w-3xl py-10 sm:py-14">
      <p className="eyebrow">บัญชีของคุณ</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">ตั้งค่า</h1>

      <section aria-labelledby="profile-heading" className="mt-10 rounded-card border border-line bg-surface p-6 shadow-lift sm:p-8">
        <h2 id="profile-heading" className="font-display text-2xl font-semibold">โปรไฟล์</h2>
        <p className="mt-1 text-sm text-muted">ข้อมูลนี้จะแสดงบนหน้าโปรไฟล์และผลงานของคุณ</p>
        <ProfileForm account={account} />
      </section>

      <section aria-labelledby="password-heading" className="mt-8 rounded-card border border-line bg-surface p-6 shadow-lift sm:p-8">
        <h2 id="password-heading" className="font-display text-2xl font-semibold">รหัสผ่าน</h2>
        <p className="mt-1 text-sm text-muted">
          อีเมลบัญชี: <span className="text-ink">{account.email}</span> — เมื่อเปลี่ยนรหัสผ่าน อุปกรณ์อื่นจะถูกออกจากระบบ
        </p>
        <PasswordForm />
      </section>
    </div>
  );
}
