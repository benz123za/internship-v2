import { LogoMark } from '@/components/brand/logo';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line/70">
      <div className="container-page flex flex-col items-start justify-between gap-3 py-8 text-sm text-muted sm:flex-row sm:items-center">
        <p className="flex items-center gap-2">
          <LogoMark className="size-5" />
          <span>Artlume — แสงเล็ก ๆ สำหรับทุกผลงาน</span>
        </p>
        <p>© {new Date().getFullYear()} Artlume</p>
      </div>
    </footer>
  );
}
