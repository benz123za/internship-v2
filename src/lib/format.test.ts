import { describe, expect, it } from 'vitest';
import { compactNumber, timeAgo } from './format';

const now = new Date('2026-11-30T12:00:00Z');
const ago = (ms: number) => new Date(now.getTime() - ms);

describe('timeAgo', () => {
  it('formats recent times in Thai', () => {
    expect(timeAgo(ago(10_000), now)).toBe('เมื่อสักครู่');
    expect(timeAgo(ago(5 * 60_000), now)).toBe('5 นาทีที่แล้ว');
    expect(timeAgo(ago(3 * 3_600_000), now)).toBe('3 ชั่วโมงที่แล้ว');
    expect(timeAgo(ago(2 * 86_400_000), now)).toBe('2 วันที่แล้ว');
    expect(timeAgo(ago(14 * 86_400_000), now)).toBe('2 สัปดาห์ที่แล้ว');
  });

  it('falls back to a Thai calendar date for old posts and accepts ISO strings', () => {
    expect(timeAgo('2024-01-05T00:00:00Z', now)).toMatch(/2567/);
  });

  it('never reports negative times on clock skew', () => {
    expect(timeAgo(new Date(now.getTime() + 60_000), now)).toBe('เมื่อสักครู่');
  });
});

describe('compactNumber', () => {
  it('abbreviates large numbers', () => {
    expect(compactNumber(999)).toBe('999');
    expect(compactNumber(1234)).toBe('1.2K');
  });
});
