import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { deleteImage, ImageError, isValidKey, storeAvatar, storePostImage, variantPath } from './image-store';

let dir: string;

beforeAll(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'artlume-img-'));
  process.env.UPLOAD_DIR = dir;
});

afterAll(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

const png = async (width: number, height: number) => {
  const buf = await sharp({ create: { width, height, channels: 3, background: '#e2532d' } }).png().toBuffer();
  return new File([new Uint8Array(buf)], 'test.png', { type: 'image/png' });
};

describe('storePostImage', () => {
  it('stores three webp sizes and returns dimensions + blur placeholder', async () => {
    const stored = await storePostImage(await png(2400, 1200));
    expect(isValidKey(stored.key)).toBe(true);
    expect(stored).toMatchObject({ width: 2400, height: 1200 });
    expect(stored.blurDataUrl.startsWith('data:image/webp;base64,')).toBe(true);

    const lg = await sharp(variantPath(stored.key, 'lg')).metadata();
    expect(lg).toMatchObject({ format: 'webp', width: 1800 });
    const sm = await sharp(variantPath(stored.key, 'sm')).metadata();
    expect(sm.width).toBe(480);
  });

  it('rejects non-image types and corrupt files claiming to be images', async () => {
    await expect(storePostImage(new File(['hi'], 'a.txt', { type: 'text/plain' }))).rejects.toBeInstanceOf(ImageError);
    await expect(storePostImage(new File(['not really'], 'a.png', { type: 'image/png' }))).rejects.toBeInstanceOf(
      ImageError,
    );
  });
});

describe('decompression limits', () => {
  it('rejects images above the pixel cap before decoding them', async () => {
    const huge = await sharp({ create: { width: 6000, height: 5000, channels: 3, background: '#000' } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    const file = new File([new Uint8Array(huge)], 'huge.png', { type: 'image/png' });
    await expect(storePostImage(file)).rejects.toBeInstanceOf(ImageError);
  });
});

describe('storeAvatar / deleteImage', () => {
  it('crops avatars square and removes every variant on delete', async () => {
    const key = await storeAvatar(await png(500, 300));
    const md = await sharp(variantPath(key, 'md')).metadata();
    expect([md.width, md.height]).toEqual([320, 320]);

    await deleteImage(key);
    await expect(fs.access(variantPath(key, 'md'))).rejects.toThrow();
  });

  it('refuses path-traversal keys', () => {
    expect(() => variantPath('../../etc/passwd', 'sm')).toThrow();
    expect(isValidKey('ABCDEF')).toBe(false);
  });
});
