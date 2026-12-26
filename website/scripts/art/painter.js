// Paints. A picture is first composed as plain colours (compose*, in scenes.js), then covered in brush strokes: broad
// ones all over, finer ones only where the broad ones missed something. Runs in a browser page (paint.mjs opens it).

/** Random numbers that come out the same every time, so a picture can be painted again. */
export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, 0 to 1. */
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
export function fbm(x, y, n = 4) { let s = 0, a = 0.5, t = 0; for (let k = 0; k < n; k++) { s += a * noise(x, y); t += a; a /= 2; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / t; }

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** A colour along a ramp of [where, '#colour'] stops. */
export const ramp = (stops) => {
  const s = stops.map(([t, c]) => [t, hex(c)]);
  return (t) => { let i = 1; while (i < s.length - 1 && t > s[i][0]) i++; const [a, ca] = s[i - 1], [b, cb] = s[i]; return mix(ca, cb, clamp((t - a) / (b - a))); };
};

/** A picture of plain colours, `w` by `h`. */
export class Field {
  constructor(w, h) { this.w = w; this.h = h; this.rgb = new Float32Array(w * h * 3); }
  set(x, y, c, a = 1) { const i = (y * this.w + x) * 3, d = this.rgb; for (let k = 0; k < 3; k++) d[i + k] += (c[k] - d[i + k]) * a; }
  at(x, y) { const i = (clamp(Math.round(y), 0, this.h - 1) * this.w + clamp(Math.round(x), 0, this.w - 1)) * 3; return [this.rgb[i], this.rgb[i + 1], this.rgb[i + 2]]; }
  static from(canvas) {
    const f = new Field(canvas.width, canvas.height), d = canvas.getContext('2d').getImageData(0, 0, f.w, f.h).data;
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { f.rgb[j] = d[i]; f.rgb[j + 1] = d[i + 1]; f.rgb[j + 2] = d[i + 2]; }
    return f;
  }
  blur(r) {
    const { w, h } = this, out = new Field(w, h), tmp = new Float32Array(w * h * 3);
    const pass = (src, dst, n, m, sn, sm) => { for (let j = 0; j < m; j++) for (let k = 0; k < 3; k++) { let s = 0; const o = j * sm + k; for (let i = -r; i <= r; i++) s += src[o + clamp(i, 0, n - 1) * sn]; for (let i = 0; i < n; i++) { dst[o + i * sn] = s / (2 * r + 1); s += src[o + Math.min(n - 1, i + r + 1) * sn] - src[o + Math.max(0, i - r) * sn]; } } };
    if (r < 1) { out.rgb.set(this.rgb); return out; }
    pass(this.rgb, tmp, w, h, 3, w * 3); pass(tmp, out.rgb, h, w, w * 3, 3);
    return out;
  }
}

/** Which way a brush would go: along the edges of things, and with `flow` where there are none. */
function directions(field, flow) {
  const { w, h } = field, soft = field.blur(2), L = new Float32Array(w * h), t = new Field(w, h);
  for (let i = 0; i < L.length; i++) L[i] = soft.rgb[i * 3] * 0.3 + soft.rgb[i * 3 + 1] * 0.59 + soft.rgb[i * 3 + 2] * 0.11;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = L[i + 1] - L[i - 1], gy = L[i + w] - L[i - w]; t.rgb[i * 3] = gx * gx; t.rgb[i * 3 + 1] = gy * gy; t.rgb[i * 3 + 2] = gx * gy; }
  const s = t.blur(5);
  return (x, y) => {
    const [xx, yy, xy] = s.at(x, y), pull = clamp((xx + yy) / 6), a = 0.5 * Math.atan2(2 * xy, xx - yy) + Math.PI / 2, f = flow(x, y);
    let d = a - f; d -= Math.PI * Math.round(d / Math.PI);
    return f + d * pull;
  };
}

/**
 * Covers `ctx` with strokes that follow `field` (which is `k` times smaller). `layers` go from broad to fine:
 * { size, gap, miss (how wrong a spot must be to be painted again), long, dry (how much the hairs of the brush show) }.
 */
export function paint(ctx, field, { k = 2, seed = 1, layers, flow = () => 0, inside = () => true }) {
  const rnd = random(seed), W = ctx.canvas.width, H = ctx.canvas.height, dir = directions(field, flow);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const { size, gap, miss = 0, long = 5, dry = 9, wet = 0.86 } of layers) {
    const src = field.blur(Math.round(size / k / 4)), done = miss ? ctx.getImageData(0, 0, W, H).data : null, spots = [];
    for (let y = gap / 2; y < H + gap; y += gap) for (let x = gap / 2; x < W + gap; x += gap) spots.push([x + (rnd() - 0.5) * gap, y + (rnd() - 0.5) * gap]);
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    for (const [x0, y0] of spots) {
      if (!inside(x0, y0)) continue;
      const c = src.at(x0 / k, y0 / k);
      if (done) { const i = (clamp(Math.round(y0), 0, H - 1) * W + clamp(Math.round(x0), 0, W - 1)) * 4; if (done[i + 3] > 200 && Math.abs(done[i] - c[0]) + Math.abs(done[i + 1] - c[1]) + Math.abs(done[i + 2] - c[2]) < miss) continue; }
      // The stroke's own line, both ways from its spot, until the colour under it is another one.
      const line = [[x0, y0]], step = size * 0.55;
      for (const way of [1, -1]) {
        let x = x0, y = y0, was = null;
        for (let n = 0; n < long / 2 + rnd() * 2; n++) {
          let a = dir(x / k, y / k); if (way < 0) a += Math.PI;
          if (was !== null) { let d = a - was; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); if (Math.abs(d) > Math.PI / 2) d -= Math.sign(d) * Math.PI; a = was + d * 0.6; }
          was = a; x += Math.cos(a) * step; y += Math.sin(a) * step;
          const e = src.at(x / k, y / k); if (Math.abs(e[0] - c[0]) + Math.abs(e[1] - c[1]) + Math.abs(e[2] - c[2]) > 42) break;
          if (way > 0) line.push([x, y]); else line.unshift([x, y]);
        }
      }
      if (line.length < 2) line.push([x0 + size * 0.4, y0]);
      const hairs = Math.max(2, Math.round(size / 2.6)), tone = (rnd() - 0.5) * dry * 1.3, warm = (rnd() - 0.5) * dry * 0.7;
      for (let b = 0; b < hairs; b++) {
        const off = (b / (hairs - 1) - 0.5) * size * 0.92, t = tone + (rnd() - 0.5) * dry * 1.5, a = Math.floor(rnd() * Math.min(2, line.length - 2)), z = line.length - Math.floor(rnd() * Math.min(2, line.length - 2));
        ctx.strokeStyle = `rgba(${(c[0] + t + warm) | 0},${(c[1] + t) | 0},${(c[2] + t - warm) | 0},${wet - rnd() * 0.3})`;
        ctx.lineWidth = (size / hairs) * (1.1 + rnd() * 0.8);
        ctx.beginPath();
        for (let i = a; i < z; i++) {
          const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = line[i][0] - ((q[1] - p[1]) / d) * off, y = line[i][1] + ((q[0] - p[0]) / d) * off;
          if (i === a) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }
}

/** The tooth of the paper: a faint grain over everything painted. */
export function grain(ctx, amount = 7) {
  const { width: W, height: H } = ctx.canvas, img = ctx.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const g = (noise(x * 0.5, y * 0.5) + noise(x * 0.13, y * 0.17) - 1) * amount; d[i] += g; d[i + 1] += g; d[i + 2] += g; }
  ctx.putImageData(img, 0, 0);
}

/** A cumulus cloud as heaps of balls: broad ones, with smaller ones growing on their tops, `deep` times over. */
export function cloud({ x, base, w, h, seed, deep: levels = 3 }) {
  const rnd = random(seed), balls = [], n = Math.max(4, Math.round(w / h * 3.6));
  const grow = (p, deep) => { balls.push(p); if (!deep) return; const kids = 5 + Math.floor(rnd() * 3); for (let i = 0; i < kids; i++) { const a = -Math.PI * (0.02 + 0.96 * ((i + rnd()) / kids)), r = p.r * (0.36 + rnd() * 0.24); grow({ x: p.x + Math.cos(a) * p.r * 0.8, y: p.y + Math.sin(a) * p.r * 0.78, z: p.z + p.r * (0.05 + rnd() * 0.5), r }, deep - 1); } };
  for (let i = 0; i < n; i++) { const u = ((i + 0.3 + rnd() * 0.4) / n) * 2 - 1, dome = Math.pow(1 - u * u, 0.7) * (0.7 + rnd() * 0.45), r = h * (0.13 + 0.2 * dome); grow({ x: x + (u * w) / 2, y: base - dome * h * 0.52, z: rnd() * r * 0.4, r }, levels); if (dome > 0.4) grow({ x: x + (u * w) / 2 + (rnd() - 0.5) * r, y: base - dome * h * 0.2, z: 0, r: r * 1.1 }, levels - 1); }
  return { balls, x, base, w, h, seed };
}

/** Puts a cloud in a field, lit from the upper left. `tones` is a ramp from its shade to its light. */
export function addCloud(field, c, tones, { light = [-0.5, -0.72, 0.48], far = 0, air = [0, 0, 0], rough = 1 } = {}) {
  const { w: W, h: H } = field, x0 = Math.max(0, Math.floor(c.x - c.w * 0.75)), x1 = Math.min(W, Math.ceil(c.x + c.w * 0.75)), y0 = Math.max(0, Math.floor(c.base - c.h * 1.5)), y1 = Math.min(H, Math.ceil(c.base + c.h * 0.3)), w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  const depth = new Float32Array(w * h).fill(-1e9), nx = new Float32Array(w * h), ny = new Float32Array(w * h), nz = new Float32Array(w * h), warp = c.h * 0.07 * rough;
  const wx = new Float32Array(w * h), wy = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = 9 / c.h, i = y * w + x; wx[i] = (fbm((x + x0) * f + c.seed, (y + y0) * f, 4) - 0.5) * 2 * warp; wy[i] = (fbm((x + x0) * f + 40, (y + y0) * f + c.seed, 4) - 0.5) * 2 * warp; }
  for (const b of c.balls) {
    const pad = b.r + warp + 1;
    for (let y = Math.max(0, Math.floor(b.y - pad - y0)); y < Math.min(h, b.y + pad - y0); y++) for (let x = Math.max(0, Math.floor(b.x - pad - x0)); x < Math.min(w, b.x + pad - x0); x++) {
      const i = y * w + x, dx = x + x0 + wx[i] - b.x, dy = y + y0 + wy[i] - b.y, d = dx * dx + dy * dy; if (d > b.r * b.r) continue;
      const s = Math.sqrt(b.r * b.r - d), z = b.z + s; if (z > depth[i]) { depth[i] = z; nx[i] = dx / b.r; ny[i] = dy / b.r; nz[i] = s / b.r; }
    }
  }
  const mask = new Field(w, h);
  for (let i = 0; i < w * h; i++) { mask.rgb[i * 3] = depth[i] > -1e8 ? 1 : 0; mask.rgb[i * 3 + 1] = Math.max(0, depth[i]); }
  const edge = mask.blur(1), near = mask.blur(Math.max(2, Math.round(c.h * 0.07)));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let a = edge.rgb[i * 3]; if (a <= 0) continue;
    const up = (c.base - (y + y0)) / c.h, foot = smooth(-0.1, 0.16, up + (fbm((x + x0) * 5 / c.h, c.seed, 3) - 0.5) * 0.3); a *= foot;
    const lit = clamp((nx[i] * light[0] + ny[i] * light[1] + nz[i] * light[2]) * 0.62 + 0.36), hollow = clamp((near.rgb[i * 3 + 1] - depth[i]) / (c.h * 0.16));
    const t = clamp(lit * 0.72 + up * 0.36 - hollow * 0.22 + (fbm((x + x0) * 14 / c.h, (y + y0) * 14 / c.h + 7, 3) - 0.5) * 0.2);
    field.set(x + x0, y + y0, mix(tones(t), air, far), a);
  }
}
