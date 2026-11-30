import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/server/session';
import { listPosts } from '@/server/queries/posts';
import { db } from '@/server/db';

const querySchema = z.object({
  scope: z.enum(['all', 'following', 'author', 'saved', 'tag']).default('all'),
  value: z.string().max(60).optional(),
  cursor: z.string().max(40).optional(),
});

/** GET /api/feed?scope=all&cursor=... — next page for infinite scroll. */
export async function GET(req: Request) {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const parsed = querySchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid query' }, { status: 400 });
  }
  const { scope, value, cursor } = parsed.data;
  const viewer = await getCurrentUser();

  // "saved" is private: value is a username and must be the viewer's own.
  let resolvedValue = value;
  if (scope === 'saved') {
    if (!viewer || viewer.username !== value) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    resolvedValue = viewer.id;
  }
  if (scope === 'author' && value) {
    resolvedValue = value.toLowerCase();
    const exists = await db.user.count({ where: { username: resolvedValue } });
    if (!exists) return NextResponse.json({ items: [], nextCursor: null });
  }

  const page = await listPosts({
    scope,
    value: resolvedValue,
    cursor: cursor ?? null,
    viewerId: viewer?.id ?? null,
  });
  return NextResponse.json(page, {
    headers: { 'Cache-Control': viewer ? 'private, no-store' : 'public, max-age=15' },
  });
}
