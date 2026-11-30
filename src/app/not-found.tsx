import type { Metadata } from 'next';
import { LinkButton } from '@/components/ui/button';

export const metadata: Metadata = { title: 'ไม่พบหน้านี้' };

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[7rem] font-semibold leading-none tracking-tight text-lume sm:text-[9rem]">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">ไม่พบหน้าที่คุณตามหา</h1>
      <p className="mt-2 max-w-md text-muted">ผลงานหรือโปรไฟล์นี้อาจถูกลบ หรือลิงก์อาจไม่ถูกต้อง</p>
      <LinkButton href="/" variant="ink" size="lg" className="mt-8">
        กลับหน้าแรก
      </LinkButton>
    </div>
  );
}
