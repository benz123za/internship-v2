import type { Metadata } from 'next';
import { getCurrentUser } from '@/server/session';
import { countPostsByTag, listPosts } from '@/server/queries/posts';
import { PostGrid } from '@/components/posts/post-grid';
import { EmptyState } from '@/components/ui/empty-state';
import { LinkButton } from '@/components/ui/button';
import { compactNumber } from '@/lib/format';
import { LIMITS } from '@/lib/validation';

type Params = Promise<{ tag: string }>;

const normalizeTag = (raw: string): string => {
  let value = raw;
  try {
    value = decodeURIComponent(raw);
  } catch {
    // keep raw value if it isn't valid URI encoding
  }
  return value.replace(/^#/, '').trim().toLowerCase().slice(0, LIMITS.tagMax);
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const tag = normalizeTag((await params).tag);
  return {
    title: `#${tag}`,
    description: `ผลงานที่ติดแท็ก #${tag} บน Artlume`,
  };
}

export default async function TagPage({ params }: { params: Params }) {
  const tag = normalizeTag((await params).tag);
  const viewer = await getCurrentUser();
  const [initial, total] = await Promise.all([
    listPosts({ scope: 'tag', value: tag, viewerId: viewer?.id ?? null }),
    tag ? countPostsByTag(tag) : Promise.resolve(0),
  ]);

  return (
    <div className="container-page pt-10 sm:pt-14">
      <header className="mb-10 animate-rise">
        <p className="eyebrow">แท็ก</p>
        <h1 className="mt-2 break-words font-display text-5xl font-semibold tracking-tight sm:text-6xl">
          <span className="text-lume">#</span>
          {tag}
        </h1>
        <p className="mt-3 text-muted">{compactNumber(total)} ผลงาน</p>
      </header>

      <PostGrid
        initial={initial}
        query={{ scope: 'tag', value: tag }}
        empty={
          <EmptyState
            title="ยังไม่มีผลงานในแท็กนี้"
            action={<LinkButton href="/new">ลงผลงานพร้อมแท็กนี้</LinkButton>}
          >
            เป็นคนแรกที่ใช้แท็ก #{tag}
          </EmptyState>
        }
      />
    </div>
  );
}
