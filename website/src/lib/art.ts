/**
 * The page's line art: engravings drawn on canvas, a fresh one for each panel's size. Each motif takes a seed, so a
 * panel looks the same on every visit. All of it is original, drawn from a small Perlin noise.
 */

export type Motif = 'swell' | 'contour' | 'flow' | 'ripples' | 'halftone' | 'sunset';

type Noise = { fbm: (x: number, y: number, octaves?: number) => number; rnd: () => number };
type Ctx = CanvasRenderingContext2D;

/** Paper, graphite and the one orange sun. */
const PAPER = '#E8E4DB';
const INK = '28,29,31';
const SUN = '#E64B23';

function makeNoise(seed: number): Noise {
  let s = seed * 9301 + 49297;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const p = new Uint8Array(512);
  const g: [number, number][] = [];
  for (let i = 0; i < 256; i++) {
    p[i] = i;
    const a = rnd() * Math.PI * 2;
    g.push([Math.cos(a), Math.sin(a)]);
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const dot = (h: number, x: number, y: number) => {
    const v = g[h & 255];
    return v[0] * x + v[1] * y;
  };
  const n2 = (x: number, y: number) => {
    const X = Math.floor(x), Y = Math.floor(y), xf = x - X, yf = y - Y, xi = X & 255, yi = Y & 255;
    const u = fade(xf), v = fade(yf);
    const a = dot(p[p[xi] + yi], xf, yf), b = dot(p[p[xi + 1] + yi], xf - 1, yf);
    const c = dot(p[p[xi] + yi + 1], xf, yf - 1), d = dot(p[p[xi + 1] + yi + 1], xf - 1, yf - 1);
    const top = a + u * (b - a);
    return (top + v * (c + u * (d - c) - top)) * 1.4;
  };
  const fbm = (x: number, y: number, octaves = 4) => {
    let t = 0, amp = 0.5, f = 1;
    for (let i = 0; i < octaves; i++) {
      t += amp * n2(x * f, y * f);
      f *= 2.03;
      amp *= 0.5;
    }
    return t;
  };
  return { fbm, rnd };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ink = (alpha: number) => `rgba(${INK},${alpha.toFixed(3)})`;

/** The sun, whole or cut at the horizon. */
function sun(c: Ctx, W: number, x: number, y: number, r: number, half = false) {
  c.save();
  if (half) {
    c.beginPath();
    c.rect(0, 0, W, y);
    c.clip();
  }
  c.fillStyle = SUN;
  c.globalAlpha = 0.92;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

const MOTIFS: Record<Motif, (c: Ctx, W: number, H: number, N: Noise) => void> = {
  /** Engraved ocean swell: dense parallel lines bent by a slow field, dissolving into the paper. */
  swell(c, W, H, N) {
    if (W > 700) sun(c, W, W * 0.1, H * 0.97, Math.min(W, H) * 0.13);
    const gap = W < 600 ? 3.4 : 4;
    for (let y0 = -120; y0 < H + 120; y0 += gap) {
      let px = 0, py = 0;
      for (let x = 0; x <= W + 6; x += 6) {
        const n = N.fbm(x * 0.0014, y0 * 0.0021, 4);
        const y = y0 + 95 * n + 22 * Math.sin(x * 0.0052 + y0 * 0.013 + n * 3) + 40 * Math.sin(x * 0.0016 - y0 * 0.004);
        if (x > 0) {
          const m = smooth(-0.08, 0.22, N.fbm(x * 0.0012 + 40, y * 0.0014 + 9, 3) + 0.3 * (1 - x / W) - 0.12);
          if (m > 0.02) {
            c.strokeStyle = ink(0.78 * m);
            c.lineWidth = 0.5 + 0.7 * m;
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(x, y);
            c.stroke();
          }
        }
        px = x;
        py = y;
      }
    }
  },

  /** Tide-chart contours: the level lines of a soft field, every fifth one heavier. */
  contour(c, W, H, N) {
    const s = W < 500 ? 5 : 6, cols = Math.ceil(W / s) + 1, rows = Math.ceil(H / s) + 1;
    const f = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) f[j * cols + i] = N.fbm(i * s * 0.0024, j * s * 0.0024, 4) + 0.35 * (j / rows) - 0.2 * (i / cols);
    }
    let lvl = 0;
    for (let L = -1.1; L < 1.2; L += 0.045, lvl++) {
      c.beginPath();
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = f[j * cols + i], b = f[j * cols + i + 1], d = f[(j + 1) * cols + i], e = f[(j + 1) * cols + i + 1];
          const k = (a > L ? 1 : 0) | (b > L ? 2 : 0) | (e > L ? 4 : 0) | (d > L ? 8 : 0);
          if (k === 0 || k === 15) continue;
          const x = i * s, y = j * s, t = (p: number, q: number) => (L - p) / (q - p);
          const T = [x + s * t(a, b), y], R = [x + s, y + s * t(b, e)], B = [x + s * t(d, e), y + s], Lf = [x, y + s * t(a, d)];
          const seg = [[], [Lf, T], [T, R], [Lf, R], [R, B], [Lf, T, R, B], [T, B], [Lf, B], [B, Lf], [B, T], [T, R, B, Lf], [B, R], [R, Lf], [R, T], [T, Lf]][k];
          for (let q = 0; q < seg.length; q += 2) {
            c.moveTo(seg[q][0], seg[q][1]);
            c.lineTo(seg[q + 1][0], seg[q + 1][1]);
          }
        }
      }
      const major = lvl % 5 === 0;
      c.strokeStyle = ink(major ? 0.55 : 0.26);
      c.lineWidth = major ? 1.1 : 0.7;
      c.stroke();
    }
  },

  /** Wind on water: short combed strokes following a flow field. */
  flow(c, W, H, N) {
    const sp = W < 500 ? 7 : 8;
    c.lineCap = 'round';
    c.lineWidth = 0.8;
    for (let y = 0; y < H + sp; y += sp) {
      for (let x = 0; x < W + sp; x += sp) {
        let px = x + (N.rnd() - 0.5) * sp, py = y + (N.rnd() - 0.5) * sp;
        const m = smooth(-0.25, 0.3, N.fbm(px * 0.0016 + 7, py * 0.0016 + 3, 3) + 0.15);
        if (m < 0.05) continue;
        c.beginPath();
        c.moveTo(px, py);
        for (let k = 0; k < 9; k++) {
          const a = N.fbm(px * 0.0021, py * 0.0021, 3) * 5.2 + 0.4;
          px += Math.cos(a) * 2.6;
          py += Math.sin(a) * 2.6;
          c.lineTo(px, py);
        }
        c.strokeStyle = ink(0.5 * m);
        c.stroke();
      }
    }
  },

  /** Drops on still water: rings from a few points running into each other. */
  ripples(c, W, H, N) {
    const max = Math.hypot(W, H) * 0.62;
    c.lineWidth = 0.75;
    [[0.22, 0.3], [0.78, 0.72], [0.6, 0.12]].forEach(([fx, fy], pi) => {
      const cx = fx * W, cy = fy * H;
      for (let r = 10; r < max; r += 7) {
        c.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.03) {
          const rr = r + 14 * N.fbm(Math.cos(a) * 1.3 + pi * 5, Math.sin(a) * 1.3 + r * 0.006, 3);
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.86;
          if (a) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.strokeStyle = ink(0.4 * (1 - r / max) ** 1.4);
        c.stroke();
      }
    });
  },

  /** A halftone sky round a sun on the horizon, its glitter laid on the water as broken lines. */
  halftone(c, W, H, N) {
    const hz = H * 0.7, sx = W * (W > 520 ? 0.8 : 0.5), R = Math.min(W, H) * 0.62, sp = 8;
    c.fillStyle = ink(0.7);
    for (let y = sp / 2; y < hz; y += sp * 0.866) {
      const off = (Math.round(y / (sp * 0.866)) % 2) * sp / 2;
      for (let x = off; x < W + sp; x += sp) {
        const d = Math.hypot(x - sx, y - hz) / R;
        const r = Math.max(0, (1.3 - d) * 2.8 + N.fbm(x * 0.01, y * 0.01, 2) * 1.4);
        if (r < 0.3) continue;
        c.beginPath();
        c.arc(x, y, Math.min(r, 3.6), 0, Math.PI * 2);
        c.fill();
      }
    }
    sun(c, W, sx, hz, R * 0.34, true);
    c.lineWidth = 0.8;
    for (let y = hz + 6, k = 0; y < H; y += 5 + k * 0.35, k++) {
      for (let x = 0; x < W; ) {
        const len = 6 + N.rnd() * 40 * (1 - Math.abs(x - sx) / W);
        const near = 1 - Math.min(1, Math.abs(x - sx) / (W * (0.18 + k * 0.012)));
        c.strokeStyle = ink(0.18 + 0.5 * near);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + len, y);
        c.stroke();
        x += len + 3 + N.rnd() * 12;
      }
    }
  },

  /**
   * The closing panel: the swell again, calmer, with the sun setting into it under a fine hatched sky. The water and the
   * sun keep one size from the bottom edge (at most 150 + 130 px tall), so the panel's bottom padding keeps them clear
   * of its words (globals.css, .fin .art).
   */
  sunset(c, W, H, N) {
    const top = H - Math.min(150, H * 0.2);
    sun(c, W, W * 0.5, top + 4, Math.min(W * 0.24, 130), true);
    c.lineWidth = 0.7;
    for (let y0 = top; y0 < H + 40; y0 += 4.2) {
      const depth = (y0 - top) / (H - top);
      c.beginPath();
      for (let x = 0; x <= W; x += 6) {
        const y = y0 + 18 * N.fbm(x * 0.002, y0 * 0.004, 3) * depth + 3 * Math.sin(x * 0.012 + y0 * 0.05);
        if (x) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.strokeStyle = ink(0.25 + 0.45 * depth);
      c.stroke();
    }
    c.lineWidth = 0.6;
    for (let y0 = top - 6; y0 > 0; y0 -= 7 + (top - y0) * 0.02) {
      c.beginPath();
      c.moveTo(0, y0);
      c.lineTo(W, y0);
      c.strokeStyle = ink(0.16 * (y0 / top) ** 2);
      c.stroke();
    }
  },
};

/** Draws a motif to fill the canvas at its shown size, sharp on Retina screens. */
export function drawArt(canvas: HTMLCanvasElement, motif: Motif, seed: number, W: number, H: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  MOTIFS[motif](c, W, H, makeNoise(seed));
}
