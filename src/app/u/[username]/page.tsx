import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/server/session';
import { getProfile, type ProfileView } from '@/server/queries/users';
import { listPosts } from '@/server/queries/posts';
import { Avatar } from '@/components/ui/avatar';
import { LinkButton } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PostGrid } from '@/components/posts/post-grid';
import { FollowButton } from '@/components/social/toggle-buttons';
import { compactNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

type Params = Promise<{ username: string }>;
type SearchParams = Promise<{ tab?: string | string[] }>;

const joinedFormatter = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric' });

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfile(decodeURIComponent(username), null);
  if (!profile) return { title: 'ไม่พบผู้ใช้' };
  return {
    title: `${profile.displayName} (@${profile.username})`,
    description: profile.bio || `ผลงานของ ${profile.displayName} บน Artlume`,
  };
}

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ username: rawUsername }, { tab: rawTab }, viewer] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);
  const profile = await getProfile(decodeURIComponent(rawUsername), viewer?.id ?? null);
  if (!profile) notFound();

  const tab = rawTab === 'saved' && profile.isSelf ? 'saved' : 'posts';
  const initial =
    tab === 'saved'
      ? await listPosts({ scope: 'saved', value: profile.id, viewerId: viewer?.id ?? null })
      : await listPosts({ scope: 'author', value: profile.username, viewerId: viewer?.id ?? null });

  return (
    <div className="container-page pt-10 sm:pt-14">
      <ProfileHeader profile={profile} />

      {profile.isSelf && (
        <nav aria-label="แท็บโปรไฟล์" className="mb-8 mt-10 flex justify-center gap-2">
          <TabLink href={`/u/${profile.username}`} active={tab === 'posts'}>
            ผลงาน
          </TabLink>
          <TabLink href={`/u/${profile.username}?tab=saved`} active={tab === 'saved'}>
            ที่บันทึกไว้
          </TabLink>
        </nav>
      )}
      {!profile.isSelf && <div className="mt-10 h-px bg-line/70" />}

      <section aria-label={tab === 'saved' ? 'ผลงานที่บันทึกไว้' : 'ผลงาน'} className="mt-8">
        <PostGrid
          key={tab}
          initial={initial}
          query={{ scope: tab === 'saved' ? 'saved' : 'author', value: profile.username }}
          showAuthor={tab === 'saved'}
          empty={<ProfileEmpty profile={profile} tab={tab} />}
        />
      </section>
    </div>
  );
}

function ProfileHeader({ profile }: { profile: ProfileView }) {
  const stats = [
    { label: 'ผลงาน', value: profile.postCount },
    { label: 'ผู้ติดตาม', value: profile.followerCount },
    { label: 'กำลังติดตาม', value: profile.followingCount },
  ];

  return (
    <header className="mx-auto flex max-w-3xl animate-rise flex-col items-center text-center">
      <Avatar user={profile} size={112} className="shadow-lift" />
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        {profile.displayName}
      </h1>
      <p className="mt-1 text-muted">@{profile.username}</p>
      {profile.bio && (
        <p className="mt-4 max-w-xl whitespace-pre-line leading-relaxed text-ink/85">{profile.bio}</p>
      )}
      <p className="eyebrow mt-4">เข้าร่วมเมื่อ {joinedFormatter.format(new Date(profile.joinedAt))}</p>

      <dl className="mt-6 flex items-center divide-x divide-line rounded-full border border-line bg-surface/70 px-2 py-2">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse items-center px-5 sm:px-7">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className="font-display text-xl font-semibold tabular-nums">{compactNumber(s.value)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        {profile.isSelf ? (
          <LinkButton href="/settings" variant="outline">
            แก้ไขโปรไฟล์
          </LinkButton>
        ) : (
          <FollowButton
            username={profile.username}
            following={profile.isFollowing}
            followerCount={profile.followerCount}
          />
        )}
      </div>
    </header>
  );
}

function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'rounded-full px-5 py-2 text-sm font-semibold transition-colors',
        active ? 'bg-ink text-paper' : 'text-muted hover:bg-sunken hover:text-ink',
      )}
    >
      {children}
    </Link>
  );
}

function ProfileEmpty({ profile, tab }: { profile: ProfileView; tab: 'posts' | 'saved' }) {
  if (tab === 'saved') {
    return (
      <EmptyState
        title="ยังไม่มีผลงานที่บันทึกไว้"
        action={<LinkButton href="/" variant="outline">ไปสำรวจผลงาน</LinkButton>}
      >
        กดปุ่ม “บันทึก” ที่ผลงานที่ชอบ แล้วจะมาอยู่ตรงนี้
      </EmptyState>
    );
  }
  if (profile.isSelf) {
    return (
      <EmptyState title="ยังไม่มีผลงาน" action={<LinkButton href="/new">ลงผลงานแรก</LinkButton>}>
        แบ่งปันผลงานชิ้นแรกของคุณให้ทุกคนได้เห็น
      </EmptyState>
    );
  }
  return <EmptyState title="ยังไม่มีผลงาน">{profile.displayName} ยังไม่ได้ลงผลงาน</EmptyState>;
}
