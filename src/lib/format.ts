const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

const dateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "เมื่อสักครู่", "5 นาทีที่แล้ว", ... falls back to a date after 4 weeks. */
export const timeAgo = (date: Date | string, now: Date = new Date()): string => {
  const then = typeof date === 'string' ? new Date(date) : date;
  const seconds = Math.max(0, Math.floor((now.getTime() - then.getTime()) / 1000));

  if (seconds < MINUTE) return 'เมื่อสักครู่';
  if (seconds < HOUR) return `${Math.floor(seconds / MINUTE)} นาทีที่แล้ว`;
  if (seconds < DAY) return `${Math.floor(seconds / HOUR)} ชั่วโมงที่แล้ว`;
  if (seconds < WEEK) return `${Math.floor(seconds / DAY)} วันที่แล้ว`;
  if (seconds < 4 * WEEK) return `${Math.floor(seconds / WEEK)} สัปดาห์ที่แล้ว`;
  return dateFormatter.format(then);
};

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/** 1234 -> "1.2K" */
export const compactNumber = (n: number): string => compact.format(n);
