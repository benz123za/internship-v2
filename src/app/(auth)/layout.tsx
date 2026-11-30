import { LogoMark } from '@/components/brand/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-surface shadow-pop lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden bg-ink p-10 text-paper lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden
            className="absolute -right-24 -top-24 size-80 rounded-full bg-lume/30 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-32 -left-16 size-72 rounded-full bg-lume/15 blur-3xl"
          />
          <LogoMark className="relative size-10 [&_circle:first-child]:fill-paper [&_circle:last-child]:fill-ink" />
          <div className="relative">
            <p className="eyebrow !text-paper/60">Artlume</p>
            <p className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
              ทุกผลงาน
              <br />
              สมควรได้รับ
              <span className="text-lume"> แสง</span>
            </p>
            <p className="mt-5 max-w-sm text-paper/70">
              แบ่งปันผลงาน ติดตามนักวาดที่ชอบ และเก็บแรงบันดาลใจไว้ในแกลเลอรีของคุณเอง
            </p>
          </div>
          <p className="relative text-sm text-paper/50">แกลเลอรีของนักวาดไทย</p>
        </aside>

        <div className="flex items-center px-6 py-10 sm:px-12 sm:py-14">
          <div className="w-full animate-rise">{children}</div>
        </div>
      </div>
    </div>
  );
}
