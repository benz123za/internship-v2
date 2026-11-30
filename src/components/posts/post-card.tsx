/* eslint-disable @next/next/no-img-element -- pre-sized WebP variants from /media with srcset */
import Link from 'next/link';
import type { PostCard as PostCardData } from '@/server/queries/posts';
import { postImageSrcSet, postImageUrl } from '@/lib/media';
import { compactNumber } from '@/lib/format';
import { Avatar } from '@/components/ui/avatar';
import { BookmarkIcon, CommentIcon } from '@/components/ui/icons';

type Props = { post: PostCardData; priority?: boolean; showAuthor?: boolean };

export function PostCard({ post, priority = false, showAuthor = true }: Props) {
  return (
    <article className="group mb-4 break-inside-avoid sm:mb-5">
      <Link
        href={`/p/${post.id}`}
        className="relative block overflow-hidden rounded-card bg-sunken shadow-lift transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-pop"
        style={{ aspectRatio: `${post.width} / ${post.height}` }}
      >
        <img
          src={postImageUrl(post.imageKey, 'md')}
          srcSet={postImageSrcSet(post.imageKey)}
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw"
          alt={post.title}
          width={post.width}
          height={post.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          style={{ backgroundImage: `url(${post.blurDataUrl})` }}
          className="size-full bg-cover object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/60 via-black/10 to-transparent p-3 pt-10 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="line-clamp-2 text-sm font-semibold leading-snug">{post.title}</span>
          <span className="flex shrink-0 items-center gap-2.5 text-xs font-medium">
            <span className="flex items-center gap-1">
              <BookmarkIcon className="size-3.5" /> {compactNumber(post.saveCount)}
            </span>
            <span className="flex items-center gap-1">
              <CommentIcon className="size-3.5" /> {compactNumber(post.commentCount)}
            </span>
          </span>
        </div>
      </Link>
      {showAuthor && (
        <Link
          href={`/u/${post.author.username}`}
          className="mt-2 flex items-center gap-2 rounded-full px-1 text-sm text-muted transition-colors hover:text-ink"
        >
          <Avatar user={post.author} size={22} />
          <span className="truncate">{post.author.displayName}</span>
        </Link>
      )}
    </article>
  );
}
