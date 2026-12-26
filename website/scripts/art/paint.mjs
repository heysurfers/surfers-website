// Paints the page's pictures into public/art, and the share card's into src/app:  node scripts/art/paint.mjs [picture ...]      (make art)
// They are drawn by code (scenes.js) with a brush made of code (painter.js), so they can be changed and painted again.
// Needs playwright-core once (npm i --no-save playwright-core); it drives the Chrome you have.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), out = process.env.ART_OUT || path.join(here, '../../public/art');
const from = process.env.PLAYWRIGHT ? path.join(process.env.PLAYWRIGHT, 'x.js') : import.meta.url;
const { chromium } = createRequire(from)('playwright-core');
/** Each picture: what paints it, and the widths it is saved in. */
const PICTURES = {
  'sky-day': ['sky', ['day'], [2400, 1200], 0.8], 'sky-dusk': ['sky', ['dusk'], [2400, 1200], 0.8],
  'sea-day': ['sea', ['day'], [2400, 1200], 0.8], 'sea-dusk': ['sea', ['dusk'], [2400, 1200], 0.8],
};
/** The share card can't read webp or the cats' drawings: the same pictures for it, in src/app. */
const CARD = { 'sky-day': ['card-sky.jpg', 1200, 'image/jpeg'] }, CARD_SURFER = 'card-surfer.png', forCard = (name) => path.join(process.env.ART_OUT || path.join(here, '../../src/app'), name);
const say = (file) => console.log(`${path.basename(file)}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
const wanted = process.argv.slice(2);
const server = http.createServer((q, r) => { const name = path.basename(q.url), f = path.join(here, name); r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/html'); r.end(name.endsWith('.js') ? fs.readFileSync(f) : '<!doctype html>'); }).listen(0);
await new Promise((r) => server.on('listening', r));
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome' });
fs.mkdirSync(out, { recursive: true });
try {
  if (!wanted.length || wanted.includes('surfer')) {
    const { CAT_ART, CAT_CLIP } = await import('../../src/lib/cat-art.ts'), { surferSvg } = await import('../../src/lib/surfers.ts');
    const page = await browser.newPage({ viewport: { width: 330, height: 230 }, deviceScaleFactor: 2 });
    await page.setContent(`<body style="margin:0"><svg width="0" height="0" style="position:absolute"><clipPath id="cat-clip">${CAT_CLIP}</clipPath></svg><div style="width:330px">${surferSvg(CAT_ART, CAT_CLIP)}</div>`);
    await page.locator('div').screenshot({ path: forCard(CARD_SURFER), omitBackground: true });
    say(forCard(CARD_SURFER));
  }
  await Promise.all(Object.entries(PICTURES).filter(([n]) => !wanted.length || wanted.some((x) => n.startsWith(x))).map(async ([name, [scene, args, widths, quality]]) => {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error(name, e.message));
    await page.goto(`http://localhost:${server.address().port}/`);
    const files = await page.evaluate(async ({ scene, args, widths, quality, card }) => {
      const big = await (await import('/scenes.js'))[scene](...args);
      const save = (w, type) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(big.height * w / big.width); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, c.width, c.height); return c.toDataURL(type, quality); };
      return [...widths.map((w) => [w, save(w, 'image/webp')]), ...(card ? [[0, save(card[1], card[2])]] : [])];
    }, { scene, args, widths, quality, card: CARD[name] });
    for (const [w, url] of files) { const data = Buffer.from(url.split(',')[1], 'base64'), file = w ? path.join(out, `${name}-${w}.webp`) : forCard(CARD[name][0]); fs.writeFileSync(file, data); say(file); }
  }));
} finally { await browser.close(); server.close(); }
