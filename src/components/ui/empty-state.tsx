import type { ReactNode } from 'react';

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-card border border-dashed border-line px-6 py-16 text-center">
      <div aria-hidden className="mb-5 grid size-14 place-items-center rounded-full bg-sunken font-display text-2xl text-lume">
        ✦
      </div>
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      {children && <p className="mt-2 text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
