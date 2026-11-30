import 'server-only';
import { headers } from 'next/headers';

type Bucket = { count: number; resetAt: number };

/**
 * Fixed-window, in-memory rate limiter. Good enough for a single instance;
 * swap for Redis/Upstash if the app runs on more than one server.
 */
export const createRateLimiter = (limit: number, windowMs: number) => {
  const buckets = new Map<string, Bucket>();

  return (key: string, now: number = Date.now()): { allowed: boolean; retryAfterMs: number } => {
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      if (buckets.size > 10_000) {
        for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
      }
      return { allowed: true, retryAfterMs: 0 };
    }
    if (bucket.count >= limit) {
      return { allowed: false, retryAfterMs: bucket.resetAt - now };
    }
    buckets.set(key, { ...bucket, count: bucket.count + 1 });
    return { allowed: true, retryAfterMs: 0 };
  };
};

/**
 * Client IP for rate limiting. Clients can prepend fake entries to
 * X-Forwarded-For, so only the right-most hop (added by the nearest proxy /
 * the Next server itself) is used. Set TRUSTED_PROXY_HOPS when running behind
 * N additional reverse proxies.
 */
export const pickClientIp = (forwardedFor: string | null, realIp: string | null, trustedHops = 0): string => {
  const hops = (forwardedFor ?? '').split(',').map((h) => h.trim()).filter(Boolean);
  return hops[hops.length - 1 - trustedHops] ?? realIp ?? 'unknown';
};

export const clientIp = async (): Promise<string> => {
  const h = await headers();
  const trustedHops = Number(process.env.TRUSTED_PROXY_HOPS ?? 0) || 0;
  return pickClientIp(h.get('x-forwarded-for'), h.get('x-real-ip'), trustedHops);
};

const MINUTE = 60_000;

export const limiters = {
  auth: createRateLimiter(20, 10 * MINUTE),
  /** per target account, so rotating IPs can't brute-force one password */
  loginAccount: createRateLimiter(10, 15 * MINUTE),
  write: createRateLimiter(60, MINUTE),
  upload: createRateLimiter(20, 10 * MINUTE),
};
