// What the pictures show: the sky over the first screen and the sea under it, by day and at dusk.
import { Field, addCloud, clamp, cloud, fbm, grain, hex, mix, noise, paint, ramp, smooth } from './painter.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };

/** Golden hour by day; the last of the light at dusk. */
const LIGHT = {
  day: {
    sky: ramp([[0, '#F7A968'], [0.4, '#FABF85'], [0.75, '#FDD9A9'], [1, '#FFEBC9']]),
    cloud: ramp([[0, '#E08E66'], [0.3, '#EFAE82'], [0.52, '#FBD0A4'], [0.74, '#FFEACB'], [1, '#FFF8EA']]),
    air: [251, 205, 158], sun: ['#FFF6DA', '#FFE7AE'], warm: '#FFD594',
  },
  dusk: {
    sky: ramp([[0, '#2A1620'], [0.4, '#552530'], [0.75, '#97452F'], [1, '#C0683F']]),
    cloud: ramp([[0, '#33192A'], [0.3, '#522632'], [0.52, '#743539'], [0.74, '#9A4C3C'], [1, '#CF7C4E']]),
    air: [84, 38, 46], sun: ['#FFC27A', '#F39A55'], warm: '#A94E35',
  },
};
/** Where the sun is, in 1200ths of the sky's width. The surfer rides in front of it (globals.css, .surfer). */
const SUN = { x: 996, y: 162, r: 110 };

/** The sky: calm on the left, where the words are, and a heap of clouds on the right. */
export function sky(time, W = 2400, H = 1040) {
  const k = 2, w = W / k, h = H / k, f = new Field(w, h), T = LIGHT[time];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f.set(x, y, T.sky(y / h + (fbm(x * 0.006, y * 0.014, 4) - 0.5) * 0.16));
  const [core, rim] = T.sun.map(hex), warm = hex(T.warm);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot(x - SUN.x, y - SUN.y) / SUN.r + (noise(x * 0.09, y * 0.09) - 0.5) * 0.05;
    f.set(x, y, d < 1 ? mix(core, rim, smooth(0.2, 1, d)) : mix(f.at(x, y), warm, 0.55 * Math.pow(clamp((5 - d) / 4), 2)));
  }
  const put = (o, more) => addCloud(f, cloud(o), T.cloud, { air: T.air, ...more });
  put({ x: 300, base: 392, w: 420, h: 88, seed: 21 }, { far: 0.45 });
  put({ x: 640, base: 330, w: 300, h: 60, seed: 5 }, { far: 0.55 });
  put({ x: 90, base: 470, w: 460, h: 150, seed: 8 }, { far: 0.12 });
  put({ x: 760, base: 440, w: 460, h: 110, seed: 13 }, { far: 0.3 });
  put({ x: 1010, base: 460, w: 640, h: 300, seed: 34 }, { far: 0.05 });
  put({ x: 1160, base: 530, w: 420, h: 210, seed: 55 }, {});
  const ctx = canvas(W, H);
  paint(ctx, f, { k, seed: 4, flow: (x, y) => (fbm(x * 0.004, y * 0.008, 3) - 0.5) * 1.1, layers: [
    { size: 46, gap: 21, long: 7, dry: 7 }, { size: 24, gap: 12, miss: 16, long: 5, dry: 9 }, { size: 11, gap: 6.5, miss: 26, long: 4, dry: 10 }, { size: 5.5, gap: 4, miss: 46, long: 4, dry: 8 },
  ] });
  grain(ctx, 6);
  return ctx.canvas;
}

/** The sea under the window: a far coast, waves coming in, and a shore that ends in the page's own sand. */
export function sea(time, W = 2400, H = 760) {
  const k = 2, w = W / k, h = H / k, f = new Field(w, h), T = LIGHT[time], S = SEA[time], hz = h * 0.2, beach = h * 0.74, page = hex(S.page), water = ramp(S.water), glint = hex(S.glint), foam = hex(S.foam), wet = hex(S.wet), coast = ramp(S.coast);
  const edge = (x, row) => beach - row * h * 0.115 + (Math.sin(x * 0.0068 + row * 1.9) * 0.034 + Math.sin(x * 0.0161 + row * 4.1) * 0.016 + (noise(x * 0.035, row * 5) - 0.5) * 0.016) * h * (1.15 - row * 0.2);
  for (let x = 0; x < w; x++) {
    const u = x / w, hill = hz - h * (0.15 * smooth(0.2, 0.02, u) * (0.5 + fbm(x * 0.02, 3, 3)) + 0.19 * smooth(0.79, 0.95, u) * (0.45 + fbm(x * 0.016, 9, 3)) + 0.05 * smooth(0.36, 0.16, u) * fbm(x * 0.03, 5, 3));
    const lines = [0, 1, 2].map((r) => edge(x, r));
    for (let y = 0; y < h; y++) {
      let c;
      if (y < hz) { c = T.sky(0.86 + 0.14 * (y / hz)); if (y > hill) c = mix(coast(clamp((y - hill) / (hz - hill + 1) + (fbm(x * 0.05, y * 0.07, 3) - 0.5) * 1.1)), c, 0.18); }
      else {
        const t = (y - hz) / (beach - hz), d = 1 / (t * 0.95 + 0.07), X = (x - w * 0.5) * d * 0.012 + d * 1.7, wave = fbm(X, d * 3.4, 4), crest = Math.pow(1 - Math.abs(2 * noise(X * 0.55 + 4, d * 2.3 + noise(X * 0.4, d) * 1.4) - 1), 3);
        c = mix(water(clamp(t + (wave - 0.5) * 0.42)), glint, clamp(crest * 0.62 * (0.4 + wave) + (wave > 0.66 ? 0.3 : 0)));
        // Three lines of foam, each with the shade of its wave in front of it.
        lines.forEach((e, r) => { if (!r) return; const near = (y - e) / h, thick = 0.012 + 0.02 * noise(x * 0.02 + r * 11, 2); if (near > -thick && near < 0.004) c = mix(c, foam, 0.92 * smooth(-thick, -thick * 0.3, near) * (0.55 + 0.6 * noise(x * 0.05, r * 9 + y * 0.2))); else if (near >= 0.004 && near < 0.035) c = mix(c, water(0.5), 0.5 * (1 - (near - 0.004) / 0.031)); else if (near <= -thick && near > -0.06) c = mix(c, foam, 0.34 * smooth(0.52, 0.7, fbm(x * 0.05, y * 0.12 + r, 3))); });
        const e = lines[0], in_ = (y - e) / h;
        if (in_ > -0.02) { const lace = clamp(smooth(-0.02, -0.004, in_) + (fbm(x * 0.06, y * 0.1, 3) - 0.5) * 0.8); c = mix(c, foam, lace * 0.95); }
        if (in_ > 0.012) c = mix(wet, page, smooth(0.012, 0.13, in_ + (fbm(x * 0.02, y * 0.05, 3) - 0.5) * 0.05));
      }
      f.set(x, y, c);
    }
  }
  const ctx = canvas(W, H);
  paint(ctx, f, { k, seed: 9, flow: (x, y) => (noise(x * 0.01, y * 0.03) - 0.5) * 0.3, layers: [{ size: 34, gap: 16, long: 7, dry: 5 }, { size: 17, gap: 9, miss: 14, long: 6, dry: 8 }, { size: 8, gap: 5.5, miss: 26, long: 5, dry: 9 }, { size: 4.5, gap: 3.6, miss: 44, long: 4, dry: 7 }] });
  // Its top melts into the sky and its bottom into the page.
  const fade = ctx.createLinearGradient(0, 0, 0, H); fade.addColorStop(0, 'transparent'); fade.addColorStop(0.1, '#000'); fade.addColorStop(0.86, '#000'); fade.addColorStop(1, 'transparent');
  ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = fade; ctx.fillRect(0, 0, W, H);
  return ctx.canvas;
}
const SEA = {
  day: { page: '#FFF5E6', wet: '#F0CD9F', foam: '#FFFBF1', glint: '#FFDCA6', water: [[0, '#F5B67F'], [0.2, '#E7A984'], [0.42, '#A9A892'], [0.7, '#5E9E94'], [1, '#6FB0A0']], coast: [[0, '#E9A880'], [0.5, '#D68A6C'], [1, '#C6775F']] },
  dusk: { page: '#1C1315', wet: '#4A2A2A', foam: '#E3A67F', glint: '#E58E58', water: [[0, '#A9563C'], [0.25, '#74383A'], [0.6, '#3F2A38'], [1, '#4E3440']], coast: [[0, '#7A3A35'], [0.5, '#5A2A30'], [1, '#43202A']] },
};
