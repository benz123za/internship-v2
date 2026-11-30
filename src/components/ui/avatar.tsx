/* eslint-disable @next/next/no-img-element -- images are pre-sized WebP from /media */
import { avatarUrl } from '@/lib/media';
import { cn } from '@/lib/cn';

type AvatarProps = {
  user: { displayName: string; avatarKey: string | null };
  size?: number;
  className?: string;
};

// Deterministic warm hues for initials fallbacks.
const HUES = [14, 28, 42, 160, 200, 330];

const hueFor = (name: string) => HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];

export function Avatar({ user, size = 36, className }: AvatarProps) {
  const src = avatarUrl(user.avatarKey, size > 96 ? 'md' : 'sm');
  const style = { width: size, height: size };

  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        style={style}
        className={cn('shrink-0 rounded-full bg-sunken object-cover ring-1 ring-line', className)}
      />
    );
  }
  const initial = [...user.displayName.trim()][0]?.toUpperCase() ?? '?';
  return (
    <span
      aria-hidden
      style={{ ...style, backgroundColor: `hsl(${hueFor(user.displayName)} 55% 82%)`, fontSize: size * 0.42 }}
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-display font-semibold text-[#2b1d12] ring-1 ring-line',
        className,
      )}
    >
      {initial}
    </span>
  );
}
