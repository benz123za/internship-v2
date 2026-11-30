import 'server-only';
import type { Prisma } from '@prisma/client';
import { db } from '../db';

export const FEED_PAGE_SIZE = 24;

const authorSelect = { username: true, displayName: true, avatarKey: true } as const;

const cardSelect = {
  id: true,
  title: true,
  imageKey: true,
  width: true,
  height: true,
  blurDataUrl: true,
  createdAt: true,
  author: { select: authorSelect },
  _count: { select: { saves: true, comments: true } },
} satisfies Prisma.PostSelect;

export type PostAuthor = { username: string; displayName: string; avatarKey: string | null };

/** Serializable post summary used by grids (safe to pass to client components). */
export type PostCard = {
  id: string;
  title: string;
  imageKey: string;
  width: number;
  height: number;
  blurDataUrl: string;
  createdAt: string;
  author: PostAuthor;
  saveCount: number;
  commentCount: number;
};

export type FeedPage = { items: PostCard[]; nextCursor: string | null };

export type FeedQuery = {
  scope: 'all' | 'following' | 'author' | 'saved' | 'tag';
  viewerId?: string | null;
  /** username for scope=author, userId for scope=saved, tag for scope=tag */
  value?: string;
  cursor?: string | null;
  limit?: number;
};

type CardRow = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

const toCard = (p: CardRow): PostCard => ({
  id: p.id,
  title: p.title,
  imageKey: p.imageKey,
  width: p.width,
  height: p.height,
  blurDataUrl: p.blurDataUrl,
  createdAt: p.createdAt.toISOString(),
  author: p.author,
  saveCount: p._count.saves,
  commentCount: p._count.comments,
});

const feedWhere = (q: FeedQuery): Prisma.PostWhereInput | null => {
  switch (q.scope) {
    case 'all':
      return {};
    case 'following':
      return q.viewerId ? { author: { followers: { some: { followerId: q.viewerId } } } } : null;
    case 'author':
      return q.value ? { author: { username: q.value } } : null;
    case 'saved':
      return q.value ? { saves: { some: { userId: q.value } } } : null;
    case 'tag':
      return q.value ? { tags: { has: q.value.toLowerCase() } } : null;
  }
};

/** Cursor-paginated post list, newest first (ties broken by id). */
export const listPosts = async (q: FeedQuery): Promise<FeedPage> => {
  const where = feedWhere(q);
  if (!where) return { items: [], nextCursor: null };

  const limit = Math.min(Math.max(q.limit ?? FEED_PAGE_SIZE, 1), 60);
  const rows = await db.post.findMany({
    where,
    select: cardSelect,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
  });

  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).map(toCard);
  return { items, nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
};

export type CommentView = {
  id: string;
  body: string;
  createdAt: string;
  author: PostAuthor;
  canDelete: boolean;
};

export type PostDetail = PostCard & {
  description: string;
  tags: string[];
  isOwner: boolean;
  isSaved: boolean;
  isFollowingAuthor: boolean;
  comments: CommentView[];
};

export const getPostDetail = async (
  id: string,
  viewerId: string | null,
): Promise<PostDetail | null> => {
  const post = await db.post.findUnique({
    where: { id },
    select: {
      ...cardSelect,
      description: true,
      tags: true,
      authorId: true,
      comments: {
        orderBy: { createdAt: 'asc' },
        take: 200,
        select: { id: true, body: true, createdAt: true, authorId: true, author: { select: authorSelect } },
      },
      ...(viewerId ? { saves: { where: { userId: viewerId }, select: { userId: true } } } : {}),
      author: {
        select: {
          ...authorSelect,
          ...(viewerId
            ? { followers: { where: { followerId: viewerId }, select: { followerId: true } } }
            : {}),
        },
      },
    },
  });
  if (!post) return null;

  const isOwner = viewerId === post.authorId;
  return {
    ...toCard(post),
    author: { username: post.author.username, displayName: post.author.displayName, avatarKey: post.author.avatarKey },
    description: post.description,
    tags: post.tags,
    isOwner,
    isSaved: Boolean(post.saves?.length),
    isFollowingAuthor: Boolean(post.author.followers?.length),
    comments: post.comments.map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      author: c.author,
      canDelete: viewerId !== null && (viewerId === c.authorId || isOwner),
    })),
  };
};

/** Other posts by the same author, for the "more from" strip on the post page. */
export const listMoreFromAuthor = async (username: string, excludeId: string): Promise<PostCard[]> => {
  const rows = await db.post.findMany({
    where: { author: { username }, NOT: { id: excludeId } },
    select: cardSelect,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: 6,
  });
  return rows.map(toCard);
};

/** Most used tags, for discovery chips. */
export const listPopularTags = async (limit = 12): Promise<string[]> => {
  const rows = await db.$queryRaw<{ tag: string }[]>`
    SELECT tag FROM (SELECT unnest(tags) AS tag FROM posts) t
    GROUP BY tag ORDER BY count(*) DESC, tag ASC LIMIT ${limit}`;
  return rows.map((r) => r.tag);
};

export const countPostsByTag = (tag: string): Promise<number> =>
  db.post.count({ where: { tags: { has: tag.toLowerCase() } } });
