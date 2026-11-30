/** Client-safe URL helpers for stored images (served by /media/[key]/[size]). */

export const postImageUrl = (key: string, size: 'sm' | 'md' | 'lg' = 'md'): string =>
  `/media/${key}/${size}`;

export const postImageSrcSet = (key: string): string =>
  `${postImageUrl(key, 'sm')} 480w, ${postImageUrl(key, 'md')} 960w, ${postImageUrl(key, 'lg')} 1800w`;

export const avatarUrl = (key: string | null | undefined, size: 'sm' | 'md' = 'sm'): string | null =>
  key ? `/media/${key}/${size}` : null;
