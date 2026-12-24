import * as THREE from 'three';

/**
 * Procedural canvas textures for realistic 3D materials.
 * Everything is generated in the browser from deterministic math — no external image assets.
 * Textures are cached per repeat setting and reused across every stage/card.
 */

type Ctx = CanvasRenderingContext2D;

const cache = new Map<string, THREE.CanvasTexture>();

function hasDom(): boolean {
  return typeof document !== 'undefined';
}

function makeCanvas(size: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context is unavailable');
  return { canvas, ctx };
}

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finish(key: string, canvas: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture | null {
  if (!hasDom()) return null;
  const existing = cache.get(key);
  if (existing) return existing;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/** Overlapping fish scales in grayscale — used as a bump map on hard baits and soft plastics. */
export function scaleTexture(repeatX = 2.4, repeatY = 3): THREE.CanvasTexture | null {
  const key = `scale:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key)!;
  if (!hasDom()) return null;
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = '#7a7a7a';
  ctx.fillRect(0, 0, size, size);
  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const ch = size / rows;
  const r = cw * 0.64;
  for (let row = -1; row <= rows; row += 1) {
    for (let col = -1; col <= cols; col += 1) {
      const cx = col * cw + (row % 2 === 0 ? 0 : cw / 2);
      const cy = row * ch + ch * 0.58;
      const g = ctx.createRadialGradient(cx, cy - r * 0.42, r * 0.08, cx, cy, r);
      g.addColorStop(0, 'rgba(255,255,255,0.62)');
      g.addColorStop(0.52, 'rgba(175,175,175,0.34)');
      g.addColorStop(0.86, 'rgba(52,52,52,0.68)');
      g.addColorStop(1, 'rgba(18,18,18,0.88)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      // dark lower rim — reads as the free edge of each scale
      ctx.strokeStyle = 'rgba(16,16,16,0.6)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 0.8, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
    }
  }
  return finish(key, canvas, repeatX, repeatY);
}

/** Fine metallic flake speckle for paint roughness maps (glitter under clearcoat). */
export function flakeTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture | null {
  const key = `flake:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key)!;
  if (!hasDom()) return null;
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = '#d6d6d6';
  ctx.fillRect(0, 0, size, size);
  const rand = seeded(4242);
  for (let i = 0; i < 1700; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const radius = 0.35 + rand() * 1.05;
    const tone = Math.round(70 + rand() * 185);
    const alpha = 0.35 + rand() * 0.5;
    ctx.fillStyle = `rgba(${tone},${tone},${tone},${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(key, canvas, repeatX, repeatY);
}

/** 2×2 twill carbon-fibre weave — bump map for rod blanks and reel frames. */
export function carbonTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture | null {
  const key = `carbon:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key)!;
  if (!hasDom()) return null;
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  const cells = 8;
  const cell = size / cells;
  for (let j = 0; j < cells; j += 1) {
    for (let i = 0; i < cells; i += 1) {
      const x = i * cell;
      const y = j * cell;
      const warp = (i + j) % 4 < 2;
      const g = warp ? ctx.createLinearGradient(x, 0, x + cell, 0) : ctx.createLinearGradient(0, y, 0, y + cell);
      g.addColorStop(0, '#3d3d3d');
      g.addColorStop(0.5, '#e2e2e2');
      g.addColorStop(1, '#3d3d3d');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cell, cell);
    }
  }
  return finish(key, canvas, repeatX, repeatY);
}

/** Natural cork grain — bump map for rod grips. */
export function corkTexture(repeatX = 2, repeatY = 4): THREE.CanvasTexture | null {
  const key = `cork:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key)!;
  if (!hasDom()) return null;
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, size, size);
  const rand = seeded(771);
  for (let i = 0; i < 520; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 4.2;
    const h = 0.7 + rand() * 2.4;
    const tone = Math.round(45 + rand() * 190);
    ctx.fillStyle = `rgba(${tone},${tone},${tone},${0.45 + rand() * 0.4})`;
    for (const ox of [0, x < 8 ? size : 0, x > size - 8 ? -size : 0]) {
      for (const oy of [0, y < 8 ? size : 0, y > size - 8 ? -size : 0]) {
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, w, h, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return finish(key, canvas, repeatX, repeatY);
}

/** Closed-cell EVA foam grain — bump map for modern rod grips. */
export function evaTexture(repeatX = 2, repeatY = 6): THREE.CanvasTexture | null {
  const key = `eva:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key)!;
  if (!hasDom()) return null;
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = '#8f8f8f';
  ctx.fillRect(0, 0, size, size);
  const rand = seeded(1337);
  for (let i = 0; i < 4200; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const tone = Math.round(85 + rand() * 120);
    ctx.fillStyle = `rgba(${tone},${tone},${tone},${0.35 + rand() * 0.4})`;
    ctx.fillRect(x, y, 1.2, 1.2);
  }
  for (let i = 0; i < 46; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = 'rgba(30,30,30,0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(key, canvas, repeatX, repeatY);
}

/** Diamond braid weave — bump map for wound braided line on spools. */
export function braidTexture(repeatX = 4, repeatY = 2): THREE.CanvasTexture | null {
  const key = `braid:${repeatX}:${repeatY}`;
  if (cache.has(key)) return cache.get(key)!;
  if (!hasDom()) return null;
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = '#5f5f5f';
  ctx.fillRect(0, 0, size, size);
  const step = 16;
  for (let k = -size; k < size * 2; k += step) {
    for (const dir of [1, -1]) {
      const g = ctx.createLinearGradient(k, 0, k + step, 0);
      g.addColorStop(0, 'rgba(30,30,30,0.7)');
      g.addColorStop(0.5, 'rgba(235,235,235,0.85)');
      g.addColorStop(1, 'rgba(30,30,30,0.7)');
      ctx.strokeStyle = g;
      ctx.lineWidth = step * 0.52;
      ctx.beginPath();
      if (dir === 1) {
        ctx.moveTo(k, 0);
        ctx.lineTo(k + size, size);
      } else {
        ctx.moveTo(k, size);
        ctx.lineTo(k + size, 0);
      }
      ctx.stroke();
    }
  }
  return finish(key, canvas, repeatX, repeatY);
}
