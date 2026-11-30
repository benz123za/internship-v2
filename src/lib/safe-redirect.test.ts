import { describe, expect, it } from 'vitest';
import { safeNextPath } from './safe-redirect';

describe('safeNextPath', () => {
  it.each(['/', '/u/benz', '/p/abc?x=1'])('allows same-site path %s', (value) => {
    expect(safeNextPath(value)).toBe(value);
  });

  it.each(['//evil.com', '/\\evil.com', 'https://evil.com', 'javascript:alert(1)', '', null, 42, '/a\nb'])(
    'rejects %s',
    (value) => {
      expect(safeNextPath(value)).toBeNull();
    },
  );
});
