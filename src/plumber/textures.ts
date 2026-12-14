import * as THREE from 'three';

/**
 * Small procedural textures (colour + normal maps) generated pixel by pixel,
 * so they work the same in the browser and in the Node GLB export.
 * Every texture tiles seamlessly.
 */

type Height = (x: number, y: number) => number; // x, y in [0, 1)

function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Tileable value noise; `cells` = lattice cells per tile. */
function noise(x: number, y: number, cells: number, seed = 1) {
  const fx = x * cells;
  const fy = y * cells;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const w = (a: number) => ((a % cells) + cells) % cells;
  const a = hash(w(x0), w(y0), seed);
  const b = hash(w(x0 + 1), w(y0), seed);
  const c = hash(w(x0), w(y0 + 1), seed);
  const d = hash(w(x0 + 1), w(y0 + 1), seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x: number, y: number, cells: number, seed = 1) {
  return 0.5 * noise(x, y, cells, seed) + 0.3 * noise(x, y, cells * 2, seed + 7) + 0.2 * noise(x, y, cells * 4, seed + 13);
}

function dataTexture(size: number, pixel: (x: number, y: number) => [number, number, number], srgb: boolean) {
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const [r, g, b] = pixel(i / size, j / size);
      const o = (j * size + i) * 4;
      data[o] = Math.round(Math.min(1, Math.max(0, r)) * 255);
      data[o + 1] = Math.round(Math.min(1, Math.max(0, g)) * 255);
      data[o + 2] = Math.round(Math.min(1, Math.max(0, b)) * 255);
      data[o + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

function normalFromHeight(size: number, h: Height, strength: number) {
  const e = 1 / size;
  const wrap = (v: number) => v - Math.floor(v);
  return dataTexture(
    size,
    (x, y) => {
      const dx = (h(wrap(x + e), y) - h(wrap(x - e), y)) * strength;
      const dy = (h(x, wrap(y + e)) - h(x, wrap(y - e))) * strength;
      const len = Math.hypot(dx, dy, 1);
      return [(-dx / len) * 0.5 + 0.5, (-dy / len) * 0.5 + 0.5, (1 / len) * 0.5 + 0.5];
    },
    false,
  );
}

function hexRGB(hex: number): [number, number, number] {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b].map((v) => Math.pow(v, 1 / 2.2)) as [number, number, number]; // back to sRGB for the map
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ patterns */

/** Diagonal 3/1 twill with slub streaks, the classic denim weave. */
const twill: Height = (x, y) => {
  const lines = 0.5 + 0.5 * Math.sin((x * 64 + y * 64) * Math.PI * 2);
  const weft = 0.5 + 0.5 * Math.sin(y * 128 * Math.PI * 2);
  return lines * 0.75 + weft * 0.1 + noise(x, y, 64, 3) * 0.15;
};
const slub = (x: number, y: number) => noise(x * 0.25, y, 48, 5) * 0.6 + noise(x, y, 128, 9) * 0.4;

/** Stocking-stitch knit: columns of little "V" loops. */
const knitHeight: Height = (x, y) => {
  const cols = 24;
  const rows = 32;
  const u = (x * cols) % 1;
  const v = (y * rows + Math.abs(u - 0.5) * 0.9) % 1;
  const loop = Math.sin(Math.PI * u) * (0.55 + 0.45 * Math.sin(Math.PI * v));
  return loop + noise(x, y, 96, 4) * 0.12;
};

/** Pebbled leather grain. */
const grain: Height = (x, y) => {
  const n = fbm(x, y, 24, 11);
  return 1 - Math.abs(n - 0.5) * 2 + noise(x, y, 128, 12) * 0.2;
};

/** Fine jersey cotton. */
const jersey: Height = (x, y) => 0.5 + 0.5 * Math.sin(x * 160 * Math.PI * 2) * 0.6 + noise(x, y, 160, 21) * 0.4;

/** Soft suede / work-glove leather. */
const suede: Height = (x, y) => fbm(x, y, 48, 31);

/* ------------------------------------------------------------------ exports */

const cache = new Map<string, THREE.Texture>();
function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    t.name = key;
    cache.set(key, t);
  }
  return t;
}

/** Shared tileable texture sets, keyed by fabric. */
export const textures = {
  denimColor: () =>
    cached('denimColor', () =>
      dataTexture(
        256,
        (x, y) => {
          const v = 0.82 + 0.12 * twill(x, y) + 0.1 * (slub(x, y) - 0.5);
          const fleck = hash(Math.floor(x * 256), Math.floor(y * 256), 77) > 0.985 ? 0.12 : 0;
          return [v + fleck, v + fleck, v + fleck];
        },
        true,
      ),
    ),
  denimNormal: () => cached('denimNormal', () => normalFromHeight(256, twill, 2.2)),
  knitNormal: () => cached('knitNormal', () => normalFromHeight(256, knitHeight, 3.5)),
  leatherNormal: () => cached('leatherNormal', () => normalFromHeight(256, grain, 1.6)),
  jerseyNormal: () => cached('jerseyNormal', () => normalFromHeight(256, jersey, 0.9)),
  suedeNormal: () => cached('suedeNormal', () => normalFromHeight(256, suede, 1.4)),
  /** Panel of denim with a double row of contrast top-stitching along its edges (for the bib & pocket). */
  stitchedPanel: (key: string, denimHex: number, stitchHex: number, margin: number, aspect: number) =>
    cached(`stitched-${key}`, () => {
      const denim = hexRGB(denimHex);
      const thread = hexRGB(stitchHex);
      return dataTexture(
        512,
        (x, y) => {
          // distance to the nearest edge, in "panel units" so stitches stay even
          const dx = Math.min(x, 1 - x) * aspect;
          const dy = Math.min(y, 1 - y);
          const d = Math.min(dx, dy);
          const along = dx < dy ? y : x * aspect;
          let s = 0;
          for (const row of [margin, margin * 1.9]) {
            const onRow = 1 - smooth(0.0, 0.006, Math.abs(d - row));
            const dash = smooth(0.25, 0.35, ((along * 70) % 1)) * (1 - smooth(0.75, 0.85, ((along * 70) % 1)));
            s = Math.max(s, onRow * dash);
          }
          const seam = 1 - smooth(0.0, 0.01, d) * 0.25 - 0.75;
          const shade = 0.86 + 0.14 * twill((x * 3) % 1, (y * 3) % 1) + 0.08 * (slub((x * 3) % 1, (y * 3) % 1) - 0.5) - Math.max(0, seam) * 0.3;
          return [mix(denim[0] * shade, thread[0], s), mix(denim[1] * shade, thread[1], s), mix(denim[2] * shade, thread[2], s)];
        },
        true,
      );
    }),
};

/** A texture that shares its image but has its own tiling. */
export function tiled(t: THREE.Texture, repeat: number) {
  const c = t.clone();
  c.repeat.set(repeat, repeat);
  c.needsUpdate = true;
  return c;
}
