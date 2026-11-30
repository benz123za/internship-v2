import { describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('./db', () => ({ db: {} }));
const { hashToken, newSessionToken } = await import('./session');

describe('session tokens', () => {
  it('creates long, unique, url-safe tokens', () => {
    const a = newSessionToken();
    expect(a).not.toBe(newSessionToken());
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('stores only a deterministic sha256 hash of the token', () => {
    const token = newSessionToken();
    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toContain(token);
  });
});
