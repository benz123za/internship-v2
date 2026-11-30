'use server';

import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { db } from '../db';
import { getCurrentUser } from '../session';
import { limiters } from '../rate-limit';

export type ToggleResult =
  | { ok: true; active: boolean; count: number }
  | { ok: false; reason: 'auth' | 'not_found' | 'invalid' | 'rate_limited' };

const isUniqueOrMissing = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  (error.code === 'P2002' || error.code === 'P2025');

/**
 * Sets follow state explicitly (idempotent) rather than flipping it,
 * so double clicks / retries can't desync the UI.
 */
export async function setFollowAction(username: string, follow: boolean): Promise<ToggleResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: 'auth' };
  if (!limiters.write(`write:${user.id}`).allowed) return { ok: false, reason: 'rate_limited' };

  const target = await db.user.findUnique({
    where: { username: String(username).toLowerCase() },
    select: { id: true, username: true },
  });
  if (!target) return { ok: false, reason: 'not_found' };
  if (target.id === user.id) return { ok: false, reason: 'invalid' };

  const key = { followerId: user.id, followingId: target.id };
  try {
    if (follow) await db.follow.create({ data: key });
    else await db.follow.delete({ where: { followerId_followingId: key } });
  } catch (error) {
    if (!isUniqueOrMissing(error)) throw error;
  }

  const count = await db.follow.count({ where: { followingId: target.id } });
  revalidatePath(`/u/${target.username}`);
  return { ok: true, active: follow, count };
}

export async function setSaveAction(postId: string, save: boolean): Promise<ToggleResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: 'auth' };
  if (!limiters.write(`write:${user.id}`).allowed) return { ok: false, reason: 'rate_limited' };

  const id = String(postId);
  const exists = await db.post.count({ where: { id } });
  if (!exists) return { ok: false, reason: 'not_found' };

  const key = { userId: user.id, postId: id };
  try {
    if (save) await db.save.create({ data: key });
    else await db.save.delete({ where: { userId_postId: key } });
  } catch (error) {
    if (!isUniqueOrMissing(error)) throw error;
  }

  const count = await db.save.count({ where: { postId: id } });
  return { ok: true, active: save, count };
}
