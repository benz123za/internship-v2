/* eslint-disable @next/next/no-img-element -- pre-sized WebP variants from /media with srcset */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getCurrentUser } from '@/server/session';
import { getPostDetail, listMoreFromAuthor } from '@/server/queries/posts';
import { PostCard } from '@/components/posts/post-card';
import { SaveButton, FollowButton } from '@/components/social/toggle-buttons';
import { Avatar } from '@/components/ui/avatar';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { postImageSrcSet, postImageUrl } from '@/lib/media';
import { timeAgo } from '@/lib/format';
import { Comments } from './comments';
import { DeletePostButton } from './delete-post-button';

type Props = { params: Promise<{ id: string }> };

const loadPost = cache(async (id: string) => {
  const viewer = await getCurrentUser();
  const post = await getPostDetail(id, viewer?.id ?? null);
  return { viewer, post };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { post } = await loadPost(id);
  if (!post) return { title: 'ไม่พบผลงาน' };
  const description = post.description.slice(0, 160) || `ผลงานโดย ${post.author.displayName}`;
  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      images: [{ url: postImageUrl(post.imageKey, 'lg'), width: post.width, height: post.height }],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const { viewer, post } = await loadPost(id);
  if (!post) notFound();

  const more = await listMoreFromAuthor(post.author.username, post.id);

  return (
    <div className="container-page pt-6">
      <Link
        href="/"
        className="mb-5 inline-flex items-center gap-2 rounded-full text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeftIcon className="size-4" /> กลับไปแกลเลอรี
      </Link>

      <article className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
        <figure className="flex items-center justify-center overflow-hidden rounded-card bg-sunken p-2 sm:p-4">
          <img
            src={postImageUrl(post.imageKey, 'lg')}
            srcSet={postImageSrcSet(post.imageKey)}
            sizes="(min-width: 1024px) 60vw, 100vw"
            alt={post.title}
            width={post.width}
            height={post.height}
            fetchPriority="high"
            decoding="async"
            style={{ backgroundImage: `url(${post.blurDataUrl})`, aspectRatio: `${post.width} / ${post.height}` }}
            className="max-h-[85vh] w-auto max-w-full rounded-xl bg-cover object-contain"
          />
        </figure>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-line bg-surface p-5 shadow-lift sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <Link href={`/u/${post.author.username}`} className="flex min-w-0 items-center gap-3 rounded-full">
                <Avatar user={post.author} size={44} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{post.author.displayName}</span>
                  <span className="block truncate text-sm text-muted">@{post.author.username}</span>
                </span>
              </Link>
              {!post.isOwner && (
                <FollowButton
                  username={post.author.username}
                  following={post.isFollowingAuthor}
                  size="sm"
                />
              )}
            </div>

            <h1 className="mt-6 font-display text-3xl font-semibold leading-tight tracking-tight">{post.title}</h1>
            <p className="mt-1 text-sm text-muted">
              <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
            </p>
            {post.description && (
              <p className="mt-4 whitespace-pre-line leading-relaxed text-ink/90">{post.description}</p>
            )}
            {post.tags.length > 0 && (
              <ul aria-label="แท็ก" className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/t/${encodeURIComponent(tag)}`}
                      className="block rounded-full bg-sunken px-3 py-1 text-sm text-muted transition-colors hover:bg-lume/15 hover:text-ink"
                    >
                      #{tag}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <SaveButton postId={post.id} saved={post.isSaved} count={post.saveCount} />
              {post.isOwner && <DeletePostButton postId={post.id} />}
            </div>
          </div>

          <Comments postId={post.id} comments={post.comments} isSignedIn={Boolean(viewer)} />
        </aside>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="mt-16">
          <h2 id="more-title" className="mb-6 font-display text-2xl font-semibold tracking-tight">
            ผลงานอื่นของ {post.author.displayName}
          </h2>
          <div className="columns-2 gap-4 sm:gap-5 lg:columns-3 xl:columns-6">
            {more.map((p) => (
              <PostCard key={p.id} post={p} showAuthor={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
