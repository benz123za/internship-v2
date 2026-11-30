/* eslint-disable @next/next/no-img-element -- pre-sized WebP variants from /media */
import Link from 'next/link';
import { getCurrentUser } from '@/server/session';
import { listPopularTags, listPosts, type PostCard } from '@/server/queries/posts';
import { PostGrid } from '@/components/posts/post-grid';
import { EmptyState } from '@/components/ui/empty-state';
import { LinkButton } from '@/components/ui/button';
import { postImageUrl } from '@/lib/media';
import { cn } from '@/lib/cn';

export const dynamic = 'force-dynamic';

type Tab = 'all' | 'following';

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function HomePage({ searchParams }: Props) {
  const [{ tab: rawTab }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const tab: Tab = user && rawTab === 'following' ? 'following' : 'all';

  const [page, tags] = await Promise.all([
    listPosts({ scope: tab, viewerId: user?.id ?? null }),
    user ? listPopularTags() : Promise.resolve([]),
  ]);

  return (
    <div className="container-page pt-8 sm:pt-12">
      {user ? (
        <FeedHeader tab={tab} tags={tags} name={user.displayName} />
      ) : (
        <Hero collage={page.items.slice(0, 3)} />
      )}

      <PostGrid
        key={tab}
        initial={page}
        query={{ scope: tab }}
        empty={
          tab === 'following' ? (
            <EmptyState
              title="ยังไม่มีผลงานจากคนที่คุณติดตาม"
              action={<LinkButton href="/">ไปสำรวจนักวาด</LinkButton>}
            >
              ติดตามนักวาดที่ชอบ แล้วผลงานใหม่ของพวกเขาจะมาอยู่ตรงนี้
            </EmptyState>
          ) : (
            <EmptyState
              title="ยังไม่มีผลงานในแกลเลอรี"
              action={user ? <LinkButton href="/new">ลงผลงานแรก</LinkButton> : undefined}
            >
              เป็นคนแรกที่จุดแสงให้ Artlume
            </EmptyState>
          )
        }
      />
    </div>
  );
}

function FeedHeader({ tab, tags, name }: { tab: Tab; tags: string[]; name: string }) {
  const tabs: { id: Tab; label: string; href: string }[] = [
    { id: 'all', label: 'สำรวจ', href: '/' },
    { id: 'following', label: 'กำลังติดตาม', href: '/?tab=following' },
  ];
  return (
    <header className="mb-8 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">สวัสดี {name}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            วันนี้มีอะไรน่าดูบ้าง
          </h1>
        </div>
        <nav aria-label="ฟีด" className="flex rounded-full border border-line bg-surface p-1">
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              aria-current={tab === t.id ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-semibold transition-colors',
                tab === t.id ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
      {tags.length > 0 && (
        <ul aria-label="แท็กยอดนิยม" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/t/${encodeURIComponent(tag)}`}
                className="block whitespace-nowrap rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-lume hover:text-ink"
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

function Hero({ collage }: { collage: PostCard[] }) {
  const tilts = ['-rotate-6 translate-y-6', 'rotate-3 z-10', 'rotate-[8deg] translate-y-10'];
  return (
    <section aria-labelledby="hero-title" className="mb-14 grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="animate-rise">
        <p className="eyebrow">แกลเลอรีของนักวาด · Artlume</p>
        <h1
          id="hero-title"
          className="mt-4 font-display text-[clamp(2.6rem,1.6rem+4.2vw,5.2rem)] font-semibold leading-[1.02] tracking-tight"
        >
          ทุกเส้น ทุกสี
          <br />
          สมควรได้รับ<span className="italic text-lume">แสง</span>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
          ลงผลงาน ติดตามนักวาดที่ชอบ และเก็บแรงบันดาลใจไว้ในที่เดียว ไม่มีโฆษณา ไม่มีอัลกอริทึมวุ่นวาย
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/register" size="lg">
            เริ่มลงผลงานฟรี
          </LinkButton>
          <LinkButton href="/login" variant="outline" size="lg">
            เข้าสู่ระบบ
          </LinkButton>
        </div>
      </div>

      {collage.length > 0 && (
        <div aria-hidden className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center sm:h-80">
          {collage.map((post, i) => (
            <div
              key={post.id}
              className={cn(
                '-mx-6 w-40 overflow-hidden rounded-card border-4 border-surface bg-sunken shadow-pop sm:w-48',
                tilts[i],
              )}
              style={{ aspectRatio: `${post.width} / ${post.height}`, maxHeight: '18rem' }}
            >
              <img
                src={postImageUrl(post.imageKey, 'sm')}
                alt=""
                width={post.width}
                height={post.height}
                fetchPriority={i === 1 ? 'high' : 'auto'}
                style={{ backgroundImage: `url(${post.blurDataUrl})` }}
                className="size-full bg-cover object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
