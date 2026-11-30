import { cn } from '@/lib/cn';

/** Artlume mark: a lens/lamp — an arc of light over a dot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-7', className)}>
      <circle cx="16" cy="16" r="15" className="fill-ink" />
      <path d="M8 19a8 8 0 0 1 16 0" fill="none" strokeWidth="2.6" strokeLinecap="round" className="stroke-lume" />
      <circle cx="16" cy="20.5" r="2.6" className="fill-paper" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className="font-display text-[1.4rem] font-semibold leading-none tracking-tight">
        Artlume
      </span>
    </span>
  );
}
