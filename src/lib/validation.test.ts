import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  parseTags,
  postSchema,
  registerSchema,
  toFieldErrors,
  usernameSchema,
} from './validation';

describe('usernameSchema', () => {
  it('lowercases and trims valid usernames', () => {
    expect(usernameSchema.parse('  Benz_01 ')).toBe('benz_01');
  });

  it.each(['ab', 'has space', 'อักษรไทย', 'a@b', 'x'.repeat(31)])('rejects %s', (value) => {
    expect(usernameSchema.safeParse(value).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('normalizes email', () => {
    const ok = registerSchema.parse({ username: 'mint', email: ' Mint@Example.TEST ', password: 'longenough' });
    expect(ok.email).toBe('mint@example.test');
  });

  it('reports an error for every invalid field', () => {
    const bad = registerSchema.safeParse({ username: 'm', email: 'nope', password: 'short' });
    expect(bad.success).toBe(false);
    if (!bad.success) {
      expect(Object.keys(toFieldErrors(bad.error)).sort()).toEqual(['email', 'password', 'username']);
    }
  });
});

describe('parseTags', () => {
  it('splits on commas, spaces and #, dedupes and lowercases', () => {
    expect(parseTags('#Cat, cat  Painting,#ink')).toEqual(['cat', 'painting', 'ink']);
  });

  it('caps the number of tags and drops overlong ones', () => {
    const many = Array.from({ length: 15 }, (_, i) => `t${i}`).join(' ');
    expect(parseTags(many)).toHaveLength(10);
    expect(parseTags('x'.repeat(31))).toEqual([]);
  });
});

describe('postSchema', () => {
  it('requires a title and turns tags into an array', () => {
    expect(postSchema.safeParse({ title: '  ', tags: '' }).success).toBe(false);
    expect(postSchema.parse({ title: 'Hi', tags: 'a b' })).toEqual({ title: 'Hi', description: '', tags: ['a', 'b'] });
  });
});

describe('changePasswordSchema', () => {
  it('puts a mismatch error on the confirm field', () => {
    const r = changePasswordSchema.safeParse({
      currentPassword: 'x',
      newPassword: 'newpassword',
      confirmPassword: 'other',
    });
    expect(r.success).toBe(false);
    if (!r.success) expect(toFieldErrors(r.error)).toHaveProperty('confirmPassword');
  });
});
