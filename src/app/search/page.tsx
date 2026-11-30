import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentUser } from '@/server/session';
import { searchUsers, type UserSummary } from '@/server/queries/users';
import { listPopularTags, listPosts } from '@/server/queries/posts';
import { PostGrid } from '@/components/posts/post-grid';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { compactNumber } from '@/lib/format';
import { LIMITS } from '@/lib/validation';

export const metadata: Metadata = { title: 'ค้นหา' };

type SearchParams = Promise<{ q?: string | string[] }>;

/** A tag search runs for "#word" or any single word without spaces. */
const tagFromQuery = (q: string): string | null => {
  const word = q.replace(/^#/, '').trim().toLowerCase();
  if (!word || /\s/.test(word) || word.length > LIMITS.tagMax) return null;
  return q.startsWith('#') || !q.includes(' ') ? word : null;
};

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const { q: rawQ } = await searchParams;
  const q = (Array.isArray(rawQ) ? rawQ[0] : rawQ)?.trim().slice(0, 50) ?? '';

  if (!q) return <SearchLanding />;

  const tag = tagFromQuery(q);
  const viewer = await getCurrentUser();
  const [users, tagPage] = await Promise.all([
    q.startsWith('#') ? Promise.resolve([]) : searchUsers(q),
    tag ? listPosts({ scope: 'tag', value: tag, viewerId: viewer?.id ?? null }) : Promise.resolve(null),
  ]);
  const hasPosts = Boolean(tagPage && tagPage.items.length > 0);

  return (
    <div className="container-page pt-10 sm:pt-14">
      <header className="mb-10 animate-rise">
        <p className="eyebrow">ผลการค้นหา</p>
        <h1 className="mt-2 break-words font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          “{q}”
        </h1>
      </header>

      {users.length === 0 && !hasPosts && (
        <EmptyState title="ไม่พบผลลัพธ์">ลองค้นหาด้วยชื่อนักวาดหรือแท็กอื่นดูนะ</EmptyState>
      )}

      {users.length > 0 && (
        <section aria-labelledby="users-heading" className="mb-14">
          <h2 id="users-heading" className="mb-4 font-display text-2xl font-semibold">
            นักวาด
          </h2>
          <ul className="flex flex-wrap gap-3">
            {users.map((u) => (
              <UserResult key={u.username} user={u} />
            ))}
          </ul>
        </section>
      )}

      {tag && tagPage && hasPosts && (
        <section aria-labelledby="tag-heading">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 id="tag-heading" className="font-display text-2xl font-semibold">
              ผลงานในแท็ก <span className="text-lume">#</span>
              {tag}
            </h2>
            <Link href={`/t/${encodeURIComponent(tag)}`} className="text-sm font-semibold text-lume hover:underline">
              ดูทั้งหมด
            </Link>
          </div>
          <PostGrid initial={tagPage} query={{ scope: 'tag', value: tag }} />
        </section>
      )}
    </div>
  );
}

function UserResult({ user }: { user: UserSummary }) {
  return (
    <li>
      <Link
        href={`/u/${user.username}`}
        className="flex min-w-60 items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
      >
        <Avatar user={user} size={44} />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{user.displayName}</span>
          <span className="block truncate text-sm text-muted">
            @{user.username} · {compactNumber(user.postCount)} ผลงาน
          </span>
        </span>
      </Link>
    </li>
  );
}

async function SearchLanding() {
  const tags = await listPopularTags();
  return (
    <div className="container-page pt-10 sm:pt-14">
      <header className="mx-auto max-w-2xl animate-rise text-center">
        <p className="eyebrow">ค้นหา</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          อยากเจอแรงบันดาลใจแบบไหน?
        </h1>
        <p className="mt-3 text-muted">พิมพ์ชื่อนักวาดหรือ #แท็ก ในช่องค้นหาด้านบน หรือเริ่มจากแท็กยอดนิยม</p>
      </header>
      {tags.length > 0 && (
        <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
          {tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/t/${encodeURIComponent(tag)}`}
                className="inline-flex rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-lume hover:text-lume"
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
