import type { Metadata } from 'next';
import { requireUser } from '@/server/session';
import { NewPostForm } from './new-post-form';

export const metadata: Metadata = { title: 'ลงผลงานใหม่' };

export default async function NewPostPage() {
  await requireUser('/new');

  return (
    <div className="container-page max-w-5xl pt-10">
      <header className="mb-8">
        <p className="eyebrow">ลงผลงาน</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">แบ่งปันผลงานใหม่</h1>
        <p className="mt-2 text-muted">อัปโหลดรูป ตั้งชื่อ และใส่แท็กให้คนอื่นค้นเจอง่ายขึ้น</p>
      </header>
      <NewPostForm />
    </div>
  );
}
