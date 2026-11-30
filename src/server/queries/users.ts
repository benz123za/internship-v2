import 'server-only';
import { db } from '../db';

export type ProfileView = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarKey: string | null;
  joinedAt: string;
  postCount: number;
  followerCount: number;
  followingCount: number;
  isSelf: boolean;
  isFollowing: boolean;
};

export const getProfile = async (
  username: string,
  viewerId: string | null,
): Promise<ProfileView | null> => {
  const user = await db.user.findUnique({
    where: { username: username.toLowerCase() },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      avatarKey: true,
      createdAt: true,
      _count: { select: { posts: true, followers: true, following: true } },
      ...(viewerId
        ? { followers: { where: { followerId: viewerId }, select: { followerId: true } } }
        : {}),
    },
  });
  if (!user) return null;

  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatarKey: user.avatarKey,
    joinedAt: user.createdAt.toISOString(),
    postCount: user._count.posts,
    followerCount: user._count.followers,
    followingCount: user._count.following,
    isSelf: viewerId === user.id,
    isFollowing: Boolean(user.followers?.length),
  };
};

export type UserSummary = {
  username: string;
  displayName: string;
  avatarKey: string | null;
  postCount: number;
};

export const searchUsers = async (query: string, limit = 20): Promise<UserSummary[]> => {
  const q = query.trim().slice(0, 50);
  if (!q) return [];
  const users = await db.user.findMany({
    where: {
      OR: [
        { username: { contains: q.toLowerCase() } },
        { displayName: { contains: q, mode: 'insensitive' } },
      ],
    },
    select: { username: true, displayName: true, avatarKey: true, _count: { select: { posts: true } } },
    orderBy: { username: 'asc' },
    take: limit,
  });
  return users.map(({ _count, ...u }) => ({ ...u, postCount: _count.posts }));
};

/** Full editable profile for the settings page. */
export const getAccount = async (userId: string) =>
  db.user.findUnique({
    where: { id: userId },
    select: { username: true, email: true, displayName: true, bio: true, avatarKey: true },
  });
