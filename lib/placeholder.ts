/**
 * Deterministic parameters for the generated wood-plaque placeholder.
 * Seeded from the product slug so every product gets its own distinct slice
 * of wood — same slug, same wood, every render.
 */
export type WoodParams = {
  /** base wood tone (light center) */
  light: string;
  /** mid tone */
  mid: string;
  /** dark tone (outer rings) */
  dark: string;
  /** burnt rim colour */
  rim: string;
  ringCount: number;
  /** irregular blob wobble per ring, 0–1 */
  wobble: number;
  /** rotation of the whole grain, degrees */
  rotation: number;
  /** turbulence seed for the grain filter */
  seed: number;
  /** horizontal squash of rings, 0.82–1 */
  squash: number;
};

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
}

export function woodParams(slug: string): WoodParams {
  const rand = mulberry32(hashString(slug));
  // Warm wood hues: 24–38deg, varied saturation/lightness per product.
  const hue = 24 + rand() * 14;
  const sat = 38 + rand() * 22;
  const lightL = 66 + rand() * 10;
  return {
    light: hsl(hue + 2, sat, lightL),
    mid: hsl(hue, sat + 6, lightL - 16),
    dark: hsl(hue - 3, sat + 10, lightL - 30),
    rim: hsl(hue - 6, sat + 8, 16 + rand() * 6),
    ringCount: 5 + Math.floor(rand() * 4),
    wobble: 0.04 + rand() * 0.05,
    rotation: Math.floor(rand() * 360),
    seed: 1 + Math.floor(rand() * 100),
    squash: 0.85 + rand() * 0.13,
  };
}
