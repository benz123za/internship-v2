/**
 * Only allow same-site relative paths for ?next= redirects
 * ("/u/benz" ok; "//evil.com", "https://evil.com", "/\\evil.com" rejected).
 */
export const safeNextPath = (value: unknown): string | null => {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  if (/[\u0000-\u001f]/.test(value)) return null;
  return value;
};
