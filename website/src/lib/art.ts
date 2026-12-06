import { AI_LOGOS } from './ai-logos';

/**
 * The page's line art: engravings drawn on canvas, a fresh one for each panel's size. The swell, the halftone sun and
 * the sunset are the surf; the reliefs raise a shape from the app (a Mac with a folder, the AI logos, a locked phone) out of fine parallel lines, and the lines keep rolling while the panel is on screen.
 * Each drawing takes a seed, so a panel looks the same on every visit. All of it is original.
 */

export type Motif = 'swell' | 'halftone' | 'sunset';

/** Shapes from the app, raised out of engraved lines (drawRelief). */
export type Relief = 'mac' | 'plans' | 'phone';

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

/** The relief's shape, drawn white on black at the panel's size: the brighter, the higher the lines rise. */
function shapeMask(kind: Relief, W: number, H: number): Float32Array {
  const cv = document.createElement('canvas');
  const k = kind === 'plans' ? 1 : 0.5, w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = '#000';
  c.fillRect(0, 0, w, h);
  c.filter = `blur(${kind === 'plans' ? 2.2 : Math.max(2, Math.round(Math.min(w, h) * 0.016))}px)`;
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const S = Math.min(w, h);
  if (kind === 'mac') {
    const sw = Math.min(w * 0.56, h * 1.0), sh = sw * 0.62, x = (w - sw) / 2, y = h * 0.14;
    c.lineWidth = S * 0.045;
    c.beginPath(); c.roundRect(x, y, sw, sh, S * 0.03); c.stroke();
    c.beginPath(); c.moveTo(x - sw * 0.12, y + sh + S * 0.06); c.lineTo(x + sw * 1.12, y + sh + S * 0.06); c.stroke();
    // a folder in the screen
    const fw = sw * 0.38, fh = fw * 0.72, fx = w / 2 - fw / 2, fy = y + sh / 2 - fh / 2 + S * 0.01;
    c.beginPath();
    c.moveTo(fx, fy + fh * 0.15); c.lineTo(fx + fw * 0.38, fy + fh * 0.15); c.lineTo(fx + fw * 0.46, fy);
    c.lineTo(fx, fy); c.closePath(); c.fill();
    c.beginPath(); c.roundRect(fx, fy + fh * 0.12, fw, fh * 0.88, S * 0.02); c.fill();
  } else if (kind === 'plans') {
    const ids = ['claude', 'chatgpt', 'grok', 'antigravity'] as const;
    const size = Math.min(h * 0.46, (w * 0.8) / 4.6), gap = (w - size * 4) / 5;
    ids.forEach((id, i) => {
      c.save();
      c.translate(gap + i * (size + gap), (h - size) / 2);
      c.scale(size / 24, size / 24);
      c.fill(new Path2D(AI_LOGOS[id]), 'evenodd');
      c.restore();
    });
  } else {
    const ph = h * 0.78, pw = ph * 0.5, x = (w - pw) / 2, y = (h - ph) / 2;
    c.lineWidth = S * 0.04;
    c.beginPath(); c.roundRect(x, y, pw, ph, pw * 0.18); c.stroke();
    // a padlock on the screen
    const lw = pw * 0.46, lh = lw * 0.78, lx = w / 2 - lw / 2, ly = h / 2 - lh * 0.2;
    c.lineWidth = S * 0.035;
    c.beginPath(); c.arc(w / 2, ly, lw * 0.3, Math.PI, 0); c.lineTo(w / 2 + lw * 0.3, ly + 2); c.moveTo(w / 2 - lw * 0.3, ly + 2); c.lineTo(w / 2 - lw * 0.3, ly); c.stroke();
    c.beginPath(); c.roundRect(lx, ly, lw, lh, lw * 0.14); c.fill();
  }
  const img = c.getImageData(0, 0, w, h).data;
  const out = new Float32Array(W * H > 0 ? w * h : 0);
  for (let i = 0; i < w * h; i++) out[i] = img[i * 4] / 255;
  (out as Float32Array & { w?: number; h?: number }).w = w;
  (out as Float32Array & { w?: number; h?: number }).h = h;
  return out;
}

const masks = new Map<string, Float32Array & { w?: number; h?: number }>();

/**
 * A relief: horizontal engraved lines across the panel that rise and darken over the shape, so it stands out of the
 * paper like an engraving. `t` is time in seconds: the lines roll gently, more on the flat paper than on the shape.
 */
export function drawRelief(canvas: HTMLCanvasElement, kind: Relief, W: number, H: number, t = 0) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  const c = canvas.getContext('2d');
  if (!c) return;
  const key = `${kind}:${W}x${H}`;
  let m = masks.get(key);
  if (!m) { m = shapeMask(kind, W, H); masks.set(key, m); }
  const mw = m.w!, mh = m.h!;
  const at = (x: number, y: number) => {
    const i = Math.min(mw - 1, Math.max(0, (x * mw / W) | 0)), j = Math.min(mh - 1, Math.max(0, (y * mh / H) | 0));
    return m![j * mw + i];
  };
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  const gap = W < 500 ? 4.2 : 4.6, amp = Math.min(18, H * 0.055) * (kind === 'plans' ? 0.7 : 1), step = 4;
  c.lineCap = 'round';
  for (let y0 = -amp; y0 < H + amp; y0 += gap) {
    // two strokes per line: the paper (light, thin) and the shape (dark, heavier)
    const lo = new Path2D(), hi = new Path2D();
    let px = 0, py = 0, pin = false;
    for (let x = 0; x <= W + step; x += step) {
      const v = at(x, y0);
      const wave = Math.sin(x * 0.011 + y0 * 0.045 + t * 0.9) * 1.6 * (1 - v) + Math.sin(x * 0.004 - t * 0.5 + y0 * 0.01) * 1.2;
      const y = y0 - v * amp + wave;
      const inside = v > 0.32;
      if (x > 0) {
        const path = inside || pin ? hi : lo;
        path.moveTo(px, py);
        path.lineTo(x, y);
      }
      px = x; py = y; pin = inside;
    }
    c.strokeStyle = ink(0.24);
    c.lineWidth = 0.7;
    c.stroke(lo);
    c.strokeStyle = ink(0.78);
    c.lineWidth = 1.35;
    c.stroke(hi);
  }
}
