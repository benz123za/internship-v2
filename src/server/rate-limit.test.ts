import { describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
const { createRateLimiter, pickClientIp } = await import('./rate-limit');

describe('createRateLimiter', () => {
  it('allows up to the limit per window, then blocks with a retry time', () => {
    const limit = createRateLimiter(2, 1000);
    expect(limit('ip', 0).allowed).toBe(true);
    expect(limit('ip', 100).allowed).toBe(true);
    expect(limit('ip', 200)).toEqual({ allowed: false, retryAfterMs: 800 });
    expect(limit('other-ip', 200).allowed).toBe(true);
  });

  it('resets after the window passes', () => {
    const limit = createRateLimiter(1, 1000);
    limit('k', 0);
    expect(limit('k', 500).allowed).toBe(false);
    expect(limit('k', 1000).allowed).toBe(true);
  });
});

describe('pickClientIp', () => {
  it('ignores spoofed left-most X-Forwarded-For entries', () => {
    expect(pickClientIp('1.1.1.1, 2.2.2.2, 10.0.0.5', null)).toBe('10.0.0.5');
  });

  it('skips trusted proxy hops from the right', () => {
    expect(pickClientIp('1.1.1.1, 203.0.113.9, 10.0.0.5', null, 1)).toBe('203.0.113.9');
  });

  it('falls back to x-real-ip, then a constant', () => {
    expect(pickClientIp(null, '9.9.9.9')).toBe('9.9.9.9');
    expect(pickClientIp('', null)).toBe('unknown');
  });
});
