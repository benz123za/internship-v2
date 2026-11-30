'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Avatar } from '@/components/ui/avatar';
import { BookmarkIcon, LogoutIcon, SettingsIcon, UserIcon } from '@/components/ui/icons';
import { logoutAction } from '@/server/actions/auth';
import type { CurrentUser } from '@/server/session';

const itemClass =
  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink transition-colors hover:bg-sunken focus-visible:bg-sunken';

export function UserMenu({ user }: { user: CurrentUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close on navigation, outside click and Escape.
  useEffect(() => setIsOpen(false), [pathname]);
  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="เมนูบัญชี"
        onClick={() => setIsOpen((v) => !v)}
        className="rounded-full transition-transform active:scale-95"
      >
        <Avatar user={user} size={38} />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-60 origin-top-right animate-rise rounded-2xl border border-line bg-surface p-2 shadow-pop"
        >
          <div className="px-3 pb-2 pt-1.5">
            <p className="truncate font-semibold">{user.displayName}</p>
            <p className="truncate text-sm text-muted">@{user.username}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link role="menuitem" href={`/u/${user.username}`} className={itemClass}>
            <UserIcon className="size-4" /> โปรไฟล์ของฉัน
          </Link>
          <Link role="menuitem" href={`/u/${user.username}?tab=saved`} className={itemClass}>
            <BookmarkIcon className="size-4" /> ที่บันทึกไว้
          </Link>
          <Link role="menuitem" href="/settings" className={itemClass}>
            <SettingsIcon className="size-4" /> ตั้งค่า
          </Link>
          <div className="my-1 h-px bg-line" />
          <form action={logoutAction}>
            <button role="menuitem" type="submit" className={itemClass}>
              <LogoutIcon className="size-4" /> ออกจากระบบ
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
