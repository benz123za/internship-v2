import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

const control =
  'w-full rounded-xl border border-line bg-surface px-4 text-[0.95rem] text-ink placeholder:text-muted/70 ' +
  'transition-colors duration-150 hover:border-ink/30 focus:border-lume focus:outline-none focus:ring-4 focus:ring-lume/15 ' +
  'aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/15';

type FieldShellProps = {
  label: string;
  name: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
};

/** Label + control + error/hint with matching aria wiring. */
export function FieldShell({ label, name, error, hint, children }: FieldShellProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = ComponentProps<'input'> & { label: string; name: string; error?: string; hint?: ReactNode };

export function TextField({ label, name, error, hint, className, ...rest }: InputProps) {
  return (
    <FieldShell label={label} name={name} error={error} hint={hint}>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className={cn(control, 'h-12', className)}
        {...rest}
      />
    </FieldShell>
  );
}

type TextAreaProps = ComponentProps<'textarea'> & { label: string; name: string; error?: string; hint?: ReactNode };

export function TextAreaField({ label, name, error, hint, className, ...rest }: TextAreaProps) {
  return (
    <FieldShell label={label} name={name} error={error} hint={hint}>
      <textarea
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className={cn(control, 'min-h-28 resize-y py-3 leading-relaxed', className)}
        {...rest}
      />
    </FieldShell>
  );
}

/** Form-level message (success or error). */
export function FormMessage({ ok, message }: { ok?: boolean; message?: string }) {
  if (!message) return null;
  return (
    <p
      role={ok ? 'status' : 'alert'}
      className={cn(
        'rounded-xl px-4 py-3 text-sm',
        ok ? 'bg-moss/10 text-moss' : 'bg-danger/10 text-danger',
      )}
    >
      {message}
    </p>
  );
}
