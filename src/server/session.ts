import 'server-only';
import crypto from 'crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';

export const SESSION_COOKIE = 'artlume_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
/** Extend the session when less than this much time is left. */
const RENEW_THRESHOLD_MS = 15 * 24 * 60 * 60 * 1000;

export const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

export const newSessionToken = (): string => crypto.randomBytes(32).toString('base64url');

const cookieOptions = (expires: Date) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  expires,
});

/**
 * Creates a session row and sets the httpOnly cookie. Also drops the session
 * this browser had before (if any) and this user's expired rows.
 */
export const createSession = async (userId: string): Promise<void> => {
  const jar = await cookies();
  const previous = jar.get(SESSION_COOKIE)?.value;
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.$transaction([
    db.session.deleteMany({
      where: {
        OR: [
          ...(previous ? [{ id: hashToken(previous) }] : []),
          { userId, expiresAt: { lt: new Date() } },
        ],
      },
    }),
    db.session.create({ data: { id: hashToken(token), userId, expiresAt } }),
  ]);
  jar.set(SESSION_COOKIE, token, cookieOptions(expiresAt));
};

export const destroySession = async (): Promise<void> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { id: hashToken(token) } });
  }
  jar.delete(SESSION_COOKIE);
};

export type CurrentUser = {
  id: string;
  username: string;
  displayName: string;
  avatarKey: string | null;
};

/** The signed-in user, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { id: hashToken(token) },
    select: {
      id: true,
      expiresAt: true,
      user: { select: { id: true, username: true, displayName: true, avatarKey: true } },
    },
  });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() <= now) {
    await db.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  if (session.expiresAt.getTime() - now < RENEW_THRESHOLD_MS) {
    // Cookies can only be written in Server Actions / Route Handlers. Renew the
    // cookie first and extend the DB row only if that worked, so the two never
    // drift apart; during a page render we simply wait for the next action.
    const expiresAt = new Date(now + SESSION_TTL_MS);
    let renewed = false;
    try {
      (await cookies()).set(SESSION_COOKIE, token, cookieOptions(expiresAt));
      renewed = true;
    } catch {
      /* read-only cookie store during render */
    }
    if (renewed) {
      await db.session.update({ where: { id: session.id }, data: { expiresAt } });
    }
  }
  return session.user;
});

/** For pages and actions that need a signed-in user. */
export const requireUser = async (redirectTo?: string): Promise<CurrentUser> => {
  const user = await getCurrentUser();
  if (!user) {
    redirect(redirectTo ? `/login?next=${encodeURIComponent(redirectTo)}` : '/login');
  }
  return user;
};

/** Removes all sessions for a user (e.g. after a password change), except optionally one. */
export const revokeOtherSessions = async (userId: string): Promise<void> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await db.session.deleteMany({
    where: { userId, ...(token ? { NOT: { id: hashToken(token) } } : {}) },
  });
};
