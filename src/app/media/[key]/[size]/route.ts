import fs from 'fs/promises';
import { isValidKey, variantPath } from '@/server/images';

const ALLOWED_SIZES = new Set(['sm', 'md', 'lg']);

// Image variants are immutable (new upload => new key), so cache forever.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ key: string; size: string }> },
) {
  const { key, size } = await params;
  if (!isValidKey(key) || !ALLOWED_SIZES.has(size)) {
    return new Response('Not found', { status: 404 });
  }
  try {
    const data = await fs.readFile(variantPath(key, size));
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
