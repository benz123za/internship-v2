import Link from 'next/link';
import { getCurrentUser } from '@/server/session';
import { Logo } from '@/components/brand/logo';
import { LinkButton } from '@/components/ui/button';
import { SearchBox } from './search-box';
import { UserMenu } from './user-menu';

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
      <div className="container-page flex h-16 items-center gap-3 sm:gap-6">
        <Link href="/" aria-label="Artlume หน้าแรก" className="shrink-0 rounded-full">
          <Logo className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
        </Link>

        <SearchBox />

        <nav aria-label="บัญชี" className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <LinkButton href="/new" size="md" className="max-sm:size-10 max-sm:px-0" aria-label="ลงผลงานใหม่">
                <PlusIcon />
                <span className="max-sm:hidden">ลงผลงาน</span>
              </LinkButton>
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <LinkButton href="/login" variant="ghost" size="md">
                เข้าสู่ระบบ
              </LinkButton>
              <LinkButton href="/register" variant="ink" size="md" className="max-sm:hidden">
                สมัครสมาชิก
              </LinkButton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}
