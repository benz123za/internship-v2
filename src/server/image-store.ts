// Image processing core (no server-only guard so prisma/seed.ts can use it).
// App code should import from ./images instead.
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { ACCEPTED_IMAGE_TYPES, LIMITS } from '@/lib/validation';

/**
 * Images are re-encoded to WebP in fixed sizes and stored outside public/.
 * They're served by src/app/media/[key]/[size]/route.ts.
 */
// Don't let libvips keep file handles open (blocks deletes on Windows; we never re-read files).
sharp.cache(false);

export const IMAGE_SIZES = { sm: 480, md: 960, lg: 1800 } as const;
export type ImageSize = keyof typeof IMAGE_SIZES;
export const AVATAR_SIZES = { sm: 96, md: 320 } as const;

const KEY_RE = /^[a-z0-9]{24}$/;

export const uploadDir = (): string =>
  path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? './storage/uploads');

export const isValidKey = (key: string): boolean => KEY_RE.test(key);

/** Absolute path for one stored variant; throws on malformed input. */
export const variantPath = (key: string, size: string): string => {
  if (!isValidKey(key) || !/^[a-z]{2}$/.test(size)) throw new Error('Invalid image key');
  return path.join(uploadDir(), key.slice(0, 2), `${key}_${size}.webp`);
};

export class ImageError extends Error {}

const readUpload = async (file: File): Promise<Buffer> => {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new ImageError('รองรับเฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF');
  }
  if (file.size === 0) throw new ImageError('ไฟล์ว่างเปล่า');
  if (file.size > LIMITS.imageMaxBytes) {
    throw new ImageError(`ไฟล์ต้องไม่เกิน ${LIMITS.imageMaxBytes / 1024 / 1024}MB`);
  }
  return Buffer.from(await file.arrayBuffer());
};

/** Caps decoded size (~100MB RGBA) so a tiny "decompression bomb" can't exhaust memory. */
const MAX_INPUT_PIXELS = 25_000_000;

const decode = (input: Buffer) =>
  // rotate() applies EXIF orientation (metadata such as GPS is dropped on re-encode);
  // flatten() puts transparent art on white so the blur placeholder never shows through.
  sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, animated: false })
    .rotate()
    .flatten({ background: '#ffffff' });

const resizeOptions = (width: number, fit: 'inside' | 'cover') => ({
  width,
  height: fit === 'cover' ? width : undefined,
  fit,
  withoutEnlargement: fit === 'inside',
});

/**
 * Decodes the upload exactly once (downscaled to the largest variant), then
 * derives every size from that small buffer one at a time to keep memory flat.
 * Returns the key and the working buffer; cleans up partial files on failure.
 */
const writeVariants = async (
  input: Buffer,
  sizes: Record<string, number>,
  fit: 'inside' | 'cover',
): Promise<{ key: string; base: Buffer }> => {
  const key = crypto.randomBytes(12).toString('hex');
  const largest = Math.max(...Object.values(sizes));
  try {
    const base = await decode(input).resize(resizeOptions(largest, fit)).png({ compressionLevel: 0 }).toBuffer();
    await fs.mkdir(path.dirname(variantPath(key, 'sm')), { recursive: true });
    const bySizeDesc = Object.entries(sizes).sort(([, a], [, b]) => b - a);
    for (const [name, width] of bySizeDesc) {
      await sharp(base).resize(resizeOptions(width, fit)).webp({ quality: 82 }).toFile(variantPath(key, name));
    }
    return { key, base };
  } catch {
    await deleteImage(key);
    throw new ImageError('ไฟล์รูปเสียหรือไม่รองรับ');
  }
};

export type StoredPostImage = {
  key: string;
  width: number;
  height: number;
  blurDataUrl: string;
};

export const storePostImage = async (file: File): Promise<StoredPostImage> => {
  const input = await readUpload(file);
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>['metadata']>>;
  try {
    meta = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new ImageError('ไฟล์รูปเสียหรือไม่รองรับ');
  }
  if ((meta.width ?? 0) * (meta.height ?? 0) > MAX_INPUT_PIXELS) {
    throw new ImageError('รูปมีความละเอียดสูงเกินไป (ไม่เกิน 25 ล้านพิกเซล)');
  }
  const rotated = (meta.orientation ?? 1) >= 5;
  const width = (rotated ? meta.height : meta.width) ?? 0;
  const height = (rotated ? meta.width : meta.height) ?? 0;
  if (!width || !height) throw new ImageError('อ่านขนาดรูปไม่ได้');

  const { key, base } = await writeVariants(input, IMAGE_SIZES, 'inside');
  try {
    const blur = await sharp(base).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
    return { key, width, height, blurDataUrl: `data:image/webp;base64,${blur.toString('base64')}` };
  } catch {
    await deleteImage(key);
    throw new ImageError('ไฟล์รูปเสียหรือไม่รองรับ');
  }
};

export const storeAvatar = async (file: File): Promise<string> => {
  const input = await readUpload(file);
  const { key } = await writeVariants(input, AVATAR_SIZES, 'cover');
  return key;
};

/** Best-effort cleanup of all variants for a key. */
export const deleteImage = async (key: string | null | undefined): Promise<void> => {
  if (!key || !isValidKey(key)) return;
  const names = [...Object.keys(IMAGE_SIZES), ...Object.keys(AVATAR_SIZES)];
  await Promise.all(
    [...new Set(names)].map((size) => fs.rm(variantPath(key, size), { force: true })),
  );
};
