// Copies the Surfers app window into the site: the app's own markup and the part of its styles that markup uses.
//   node scripts/app/capture.mjs <Surfers repo>/app      (make app-window MAC=<Surfers repo>)
// The app must be built first (npm ci && npm run build in its app/ folder). It runs on the fake engine with the made-up
// crew in demo.mjs, so nothing on the page is a drawing of the app and nothing in it is anybody's.
// Writes src/lib/app-window.json (the two windows the page opens with), src/lib/app-crew.ts (their names and words),
// public/app/window.css (the styles, plus window.css here) and public/app/scenes.json (the other chats, fetched when
// someone picks one).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CREWS, JOB } from './demo.mjs';
import { stage } from './stage.mjs';

const app = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(app, 'dist/server/main.js'))) {
  console.error('Usage: node scripts/app/capture.mjs <Surfers repo>/app   (built: npm ci && npm run build there first)');
  process.exit(1);
}
const need = createRequire(path.join(app, 'package.json'));
const postcss = createRequire(need.resolve('vite'))('postcss');
const esbuild = createRequire(need.resolve('vite'))('esbuild');
const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

// ---------- the styles: every rule of the app's sheet, kept once something on a captured screen uses it ----------

const sheet = postcss.parse(fs.readFileSync(path.join(app, 'src/ui/styles.css'), 'utf8'));
const rules = [];
sheet.walkRules((r) => { if (!(r.parent.type === 'atrule' && /keyframes$/.test(r.parent.name))) rules.push(r); });
/** A selector without what a still page can't match: states and pseudo-elements. One that stands alone becomes *. */
const STATE = String.raw`(?:::?(?:before|after|placeholder|selection|marker|-webkit-[\w-]+|-moz-[\w-]+)(?:\([^)]*\))?|:(?:hover|active|focus-visible|focus-within|focus|visited)(?![\w-]))`;
const bare = (sel) => sel
  .replace(new RegExp(`:not\\((?:${STATE})\\)`, 'g'), '')
  .replace(new RegExp(`(^|[\\s>+~,(])(?:${STATE})+`, 'g'), '$1*')
  .replace(new RegExp(STATE, 'g'), '');
const used = new Set();
const ALWAYS = /^(:root|html|body|\*)/;

async function mark(page) {
  const hits = await page.evaluate((list) => list.map((sel, i) => { try { return document.querySelector(sel) ? i : -1; } catch { return -1; } }).filter((i) => i >= 0), rules.map((r) => r.selectors.map(bare).join(', ')));
  for (const i of hits) used.add(i);
}

function css() {
  const keep = new Set([...used].map((i) => rules[i]));
  rules.forEach((r) => {
    if (!keep.has(r) && !(r.selectors.some((s) => ALWAYS.test(s) && !/[ >]/.test(s)))) return r.remove();
    // The window sits in a shadow root: the app's page is its host, and the app's window-size rules are about the window.
    // An App's frame is a plain box here (withPage), so rules about frames are about that box.
    r.selectors = r.selectors.map((s) => s
      .replace(/^html(\.[\w-]+|\[[^\]]+\]|:not\([^)]*\))/, ':host($1)')
      .replace(/^(html|:root|body|#root)(?![\w-])/, ':host')
      .replace(/(^|[\s>])iframe(?![\w-])/g, '$1[data-page]')).filter((s) => !/^:host[.:[]/.test(s));
    if (!r.selectors.length) return r.remove();
  });
  sheet.walkAtRules('font-face', (a) => a.remove());
  sheet.walkAtRules('media', (a) => { if (/width/.test(a.params)) { a.name = 'container'; a.params = `window ${a.params}`; } });
  for (let gone = true; gone;) { gone = false; sheet.walkAtRules((a) => { if (a.nodes && !a.nodes.some((n) => n.type !== 'comment')) { a.remove(); gone = true; } }); }
  const text = sheet.toString();
  sheet.walkAtRules(/keyframes$/, (a) => { if (!new RegExp(`(?<!keyframes )\\b${a.params}\\b`).test(text)) a.remove(); });
  sheet.walkComments((c) => c.remove());
  // The site serves Instrument Sans itself, under a name of its own.
  const out = sheet.toString().replace(/'Instrument Sans'/g, 'var(--font-sans)');
  return esbuild.transformSync(out, { loader: 'css', minify: true, target: ['safari17', 'chrome120', 'firefox121'] }).code.trim();
}

// ---------- the markup ----------

/** The window's markup, without what a picture of it can't use: hidden parts, names for screen readers, tips, focus. */
const markup = (page, wanted) => page.evaluate(({ wanted, crews, job }) => {
  const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 || r.height > 0; };
  const win = document.querySelector('.app');
  const copy = win.cloneNode(true);
  const live = [win, ...win.querySelectorAll('*')];
  const all = [copy, ...copy.querySelectorAll('*')];
  const drop = [];
  live.forEach((el, i) => {
    const to = all[i];
    if (el.closest('svg') && el.tagName !== 'svg') { if (el.tagName === 'title') drop.push(to); return; }
    if (['side-gutter', 'aw-gutter', 'tip-bubble', 'split-gutter', 'mact'].some((c) => el.classList.contains(c)) || getComputedStyle(el).display === 'none' || (el.id === 'side-panel') || (!seen(el) && !el.children.length && !el.textContent)) return drop.push(to);
    if (el.tagName === 'IFRAME') {
      const box = document.createElement('div');
      for (const a of ['class', 'style']) if (el.getAttribute(a)) box.setAttribute(a, el.getAttribute(a));
      box.dataset.page = '';
      to.replaceWith(box);
      return;
    }
    // Where a click goes (app-window.tsx reads data-go).
    const text = el.textContent.trim();
    if (el.matches('.prow')) { const c = crews.find((x) => text.startsWith(x.name)); if (c) to.dataset.go = c.id; }
    if (el.matches('.rail-btn')) to.dataset.go = el.dataset.space;
    if (el.matches('.srow.job') && el.dataset.job === job) to.dataset.go = 'projects';
    for (const a of [...to.attributes]) {
      if (/^(aria-(?!current|pressed|selected|expanded)|data-(?!go|space|page|placeholder)|title|role|id|name|autocomplete|spellcheck|draggable|enterkeyhint)/.test(a.name)) to.removeAttribute(a.name);
    }
    // Nothing in the picture takes the keyboard: the page's own buttons do. Browsers let Tab stop at scrolling boxes too.
    if (el.matches('button, a, input, textarea, [tabindex]') || /auto|scroll/.test(getComputedStyle(el).overflow)) to.setAttribute('tabindex', '-1');
    if (el.matches('textarea, input')) to.setAttribute('readonly', '');
    if (el.isContentEditable && el.hasAttribute('contenteditable')) to.removeAttribute('contenteditable');
  });
  drop.forEach((el) => el.remove());
  // The answers under a question, in order.
  copy.querySelectorAll('.crew-chat button').forEach((b) => { const i = (wanted || []).findIndex((w) => b.textContent.includes(w)); if (i >= 0) b.dataset.go = `answer${i}`; });
  const side = copy.querySelector('nav.side');
  const html = side.outerHTML;
  side.remove();
  return { side: html, rest: copy.innerHTML };
}, { wanted, crews: CREWS.map(({ id, name }) => ({ id, name })), job: JOB.id });

/** An App's page, inside the element that held its frame: its own shadow root, as the frame was its own page. */
const withPage = (html, page) => {
  if (!page) return html;
  const doc = fs.readFileSync(path.join(site, 'scripts/app', `${page}.html`), 'utf8')
    .replace(/<!doctype html>|<meta[^>]*>/gi, '').replace(/:root/g, ':host').replace(/(^|\n)body\{/g, '$1.page{min-height:100%;').replace(/'Instrument Sans'/g, 'var(--font-sans)')
    .replace(/<\/style>/, '</style><div class="page">').replace(/\n+/g, '') + '</div>';
  return html.replace(/(<div[^>]*data-page=""[^>]*>)<\/div>/g, (_all, open) => `${open}<template shadowrootmode="open">${doc}</template></div>`);
};

const s = await stage(app, { width: 1200, height: 740 });
try {
  const scenes = {};
  for (const c of CREWS) {
    const words = c.answers?.map(([a]) => a);
    const take = async (state) => {
      await s.crew(c.id, state);
      if (c.app && state === 'done') {
        await s.page.locator('.app-card').click();
        await s.page.getByRole('button', { name: 'Minimize' }).click();
        await s.still();
        await s.page.locator('.app-card iframe').waitFor({ timeout: 4000 }).catch(() => {});
      }
      await mark(s.page);
      const got = await markup(s.page, words);
      return { side: got.side, rest: withPage(got.rest, c.app?.page) };
    };
    const done = await take('done');
    scenes[c.id] = { side: done.side, done: done.rest, working: (await take('working')).rest, answers: [] };
    for (let i = 0; i < (c.answers?.length || 0); i++) scenes[c.id].answers.push((await take(`answer${i}`)).rest);
  }
  await s.job();
  await mark(s.page);
  const job = await markup(s.page);
  scenes.projects = { side: job.side, done: job.rest, answers: [] };

  const first = CREWS[0].id;
  const sheetText = css() + '\n' + fs.readFileSync(path.join(site, 'scripts/app/window.css'), 'utf8');
  const files = {
    'public/app/scenes.json': JSON.stringify(scenes),
    'public/app/window.css': esbuild.transformSync(sheetText, { loader: 'css', minify: true }).code.trim(),
    'src/lib/app-window.json': JSON.stringify({ crews: { side: scenes[first].side, rest: scenes[first].done }, projects: { side: job.side, rest: job.rest } }),
  };
  const v = createHash('sha256').update(Object.values(files).join('')).digest('hex').slice(0, 10);
  const plain = (md) => md.replace(/^> \[!CHOOSE\] /gm, '').replace(/^> - .*$/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  files['src/lib/app-crew.ts'] = `// Made by \`make app-window\` (scripts/app/capture.mjs) from scripts/app/demo.mjs. Do not edit by hand.
/** Changes with the window's files, so browsers can keep them for good. */
export const APP_WINDOW_V = '${v}';
/** The crew in the hero's window: \`says\` is its chat in words, for people who can't see the window. */
export const APP_CREW = ${JSON.stringify(CREWS.map((c) => ({ id: c.id, name: c.name, cat: c.avatar, says: `You: ${c.ask} ${c.name}: ${plain(c.reply)}` })), null, 2)} as const;`;
  fs.mkdirSync(path.join(site, 'public/app'), { recursive: true });
  for (const [f, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(site, f), text + '\n');
    console.log(`${f}  ${(text.length / 1024).toFixed(0)} KB, ${(gzipSync(text).length / 1024).toFixed(1)} KB zipped`);
  }
} finally {
  await s.close();
}
