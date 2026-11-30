/**
 * Deterministic generative artworks for seed data (so the demo grid isn't
 * the same few photos). Each returns an SVG string; seed.ts rasterizes it.
 */

type Rng = () => number;

const mulberry32 = (seed: number): Rng => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const PALETTES = [
  ['#f6f2ea', '#e2532d', '#182014', '#e9b44c', '#4a6741'],
  ['#1d1a2f', '#f2a07b', '#f7d6bf', '#6c5b7b', '#c06c84'],
  ['#efe6d8', '#264653', '#2a9d8f', '#e9c46a', '#e76f51'],
  ['#0f1c2e', '#f4f1de', '#e07a5f', '#81b29a', '#f2cc8f'],
  ['#fbf3e4', '#3d405b', '#d4a373', '#ccd5ae', '#bc4749'],
] as const;

type Art = { width: number; height: number; svg: string };

const wrap = (w: number, h: number, body: string): Art => ({
  width: w,
  height: h,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
});

const pick = <T,>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)] as T;

/** Layered hills under a big sun. */
const hills = (rng: Rng, p: readonly string[]): Art => {
  const [w, h] = [1200, 1500];
  let body = `<rect width="${w}" height="${h}" fill="${p[0]}"/><circle cx="${w * (0.3 + rng() * 0.4)}" cy="${h * 0.32}" r="${w * 0.2}" fill="${p[1]}"/>`;
  for (let layer = 0; layer < 4; layer++) {
    const base = h * (0.5 + layer * 0.13);
    let d = `M0 ${h} L0 ${base}`;
    for (let x = 0; x <= w; x += w / 6) d += ` Q${x + w / 12} ${base - 60 - rng() * 140} ${x + w / 6} ${base}`;
    body += `<path d="${d} L${w} ${h} Z" fill="${p[(layer % 3) + 2]}" opacity="${0.75 + layer * 0.08}"/>`;
  }
  return wrap(w, h, body);
};

/** Concentric rings, off-center. */
const rings = (rng: Rng, p: readonly string[]): Art => {
  const [w, h] = [1200, 1200];
  const cx = w * (0.35 + rng() * 0.3);
  const cy = h * (0.35 + rng() * 0.3);
  let body = `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
  for (let r = 900; r > 20; r -= 50 + rng() * 40) body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${pick(rng, p.slice(1))}"/>`;
  return wrap(w, h, body);
};

/** Bauhaus-like block composition. */
const blocks = (rng: Rng, p: readonly string[]): Art => {
  const [w, h] = [1200, 1600];
  let body = `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(rng() * 3) * 400;
    const y = Math.floor(rng() * 4) * 400;
    const c = pick(rng, p.slice(1));
    body += rng() > 0.5
      ? `<rect x="${x}" y="${y}" width="400" height="400" fill="${c}"/>`
      : `<path d="M${x} ${y + 400} A400 400 0 0 1 ${x + 400} ${y} L${x + 400} ${y + 400} Z" fill="${c}"/>`;
  }
  return wrap(w, h, body);
};

/** Flowing horizontal waves. */
const waves = (rng: Rng, p: readonly string[]): Art => {
  const [w, h] = [1500, 1000];
  let body = `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
  for (let i = 0; i < 14; i++) {
    const y = 60 + i * 66;
    const a = 30 + rng() * 50;
    body += `<path d="M0 ${y} C${w * 0.25} ${y - a} ${w * 0.5} ${y + a} ${w * 0.75} ${y} S${w} ${y - a} ${w} ${y}" fill="none" stroke="${p[(i % 4) + 1]}" stroke-width="${10 + rng() * 18}" stroke-linecap="round"/>`;
  }
  return wrap(w, h, body);
};

/** Dot grid with a gradient of sizes. */
const dots = (rng: Rng, p: readonly string[]): Art => {
  const [w, h] = [1200, 1400];
  let body = `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
  for (let x = 60; x < w; x += 90) {
    for (let y = 60; y < h; y += 90) {
      const r = 6 + ((x + y) / (w + h)) * 34 * (0.6 + rng() * 0.6);
      body += `<circle cx="${x}" cy="${y}" r="${r}" fill="${p[1 + (Math.floor(y / 300) % 4)]}"/>`;
    }
  }
  return wrap(w, h, body);
};

const STYLES = [hills, rings, blocks, waves, dots];

/** Artwork #index (stable across runs). */
export const generateArtwork = (index: number): Art => {
  const rng = mulberry32(index * 7919 + 17);
  const style = STYLES[index % STYLES.length] as (typeof STYLES)[number];
  const palette = PALETTES[(index * 3) % PALETTES.length] as readonly string[];
  return style(rng, palette);
};
