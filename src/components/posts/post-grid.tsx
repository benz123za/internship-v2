'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FeedPage, FeedQuery, PostCard as PostCardData } from '@/server/queries/posts';
import { PostCard } from './post-card';
import { Button } from '@/components/ui/button';

type Props = {
  initial: FeedPage;
  /** Same query the server used; drives /api/feed for the next pages. */
  query: Pick<FeedQuery, 'scope' | 'value'>;
  showAuthor?: boolean;
  empty?: React.ReactNode;
};

const columns = 'columns-2 gap-4 sm:gap-5 lg:columns-3 xl:columns-4';

/** Masonry grid (CSS columns) with infinite scroll via IntersectionObserver. */
export function PostGrid({ initial, query, showAuthor = true, empty }: Props) {
  const [items, setItems] = useState<PostCardData[]>(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const sentinelRef = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);

  const loadMore = useCallback(async () => {
    if (!cursor || inFlight.current) return;
    inFlight.current = true;
    setStatus('loading');
    try {
      const params = new URLSearchParams({ scope: query.scope, cursor });
      if (query.value) params.set('value', query.value);
      const res = await fetch(`/api/feed?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const page = (await res.json()) as FeedPage;
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...page.items.filter((p) => !seen.has(p.id))];
      });
      setCursor(page.nextCursor);
      setStatus('idle');
    } catch (error) {
      console.error('Failed to load more posts', error);
      setStatus('error');
    } finally {
      inFlight.current = false;
    }
  }, [cursor, query.scope, query.value]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !cursor || status === 'error') return;
    const observer = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && void loadMore(),
      { rootMargin: '800px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, loadMore, status]);

  if (items.length === 0) return <>{empty}</>;

  return (
    <div>
      <div className={columns}>
        {items.map((post, i) => (
          <PostCard key={post.id} post={post} priority={i < 4} showAuthor={showAuthor} />
        ))}
      </div>

      <div ref={sentinelRef} aria-live="polite" className="flex min-h-16 items-center justify-center py-6">
        {status === 'loading' && <span className="text-sm text-muted">กำลังโหลดผลงานเพิ่ม…</span>}
        {status === 'error' && (
          <Button variant="outline" onClick={() => void loadMore()}>
            โหลดไม่สำเร็จ ลองอีกครั้ง
          </Button>
        )}
        {!cursor && items.length > 8 && <span className="eyebrow">ดูครบแล้ว</span>}
      </div>
    </div>
  );
}

/** Placeholder grid for loading.tsx files. */
export function PostGridSkeleton({ count = 12 }: { count?: number }) {
  const heights = [260, 340, 220, 300, 380, 240];
  return (
    <div className={columns} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton mb-4 break-inside-avoid rounded-card sm:mb-5" style={{ height: heights[i % heights.length] }} />
      ))}
    </div>
  );
}
