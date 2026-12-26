// Copies the Surfers app window into the site: the app's own markup and the part of its styles that markup uses.
//   node scripts/app/capture.mjs <Surfers repo>/app      (make app-window MAC=<Surfers repo>)
// The app must be built first (npm ci && npm run build in its app/ folder). It runs on the fake engine with the made-up
// crew in demo.mjs, so nothing on the page is a drawing of the app and nothing in it is anybody's.
// Writes src/lib/app-window.json (the window the page opens with, and the smaller pieces further down), src/lib/app-crew.ts
// (each story's words), src/app/window.jpg (the same window for the share card), public/app/window.css (the styles, plus window.css here) and public/app/scenes.json (every frame
// of every story, fetched once the page is up).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CREWS, GROUP, JOB, cinema } from './demo.mjs';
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
const markup = (page, wanted) => page.evaluate(({ wanted, crews, job, group }) => {
  const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 || r.height > 0; };
  const win = document.querySelector('.app');
  const copy = win.cloneNode(true);
  const live = [win, ...win.querySelectorAll('*')];
  const all = [copy, ...copy.querySelectorAll('*')];
  const drop = [];
  live.forEach((el, i) => {
    const to = all[i];
    if (el.closest('svg') && el.tagName !== 'svg') { if (el.tagName === 'title') drop.push(to); return; }
    if (['side-gutter', 'aw-gutter', 'tip-bubble', 'split-gutter', 'mact'].some((c) => el.classList.contains(c)) || getComputedStyle(el).display === 'none' || (el.id === 'side-panel' && !el.matches('.open')) || (!seen(el) && !el.children.length && !el.textContent)) return drop.push(to);
    // An App's frame and the live picture of a browser become a box that capture.mjs fills with that page (fill).
    const live = el.matches('.cm-remote-img');
    if (el.tagName === 'IFRAME' || live) {
      const box = document.createElement('div');
      for (const a of ['class', 'style']) if (el.getAttribute(a)) box.setAttribute(a, el.getAttribute(a));
      box.dataset.page = live ? 'cinema' : 'price-watch';
      to.replaceWith(box);
      return;
    }
    // Where a click goes (app-window.tsx reads data-go).
    const text = el.textContent.trim();
    if (el.matches('.prow')) { const c = crews.find((x) => text.startsWith(x.name)); if (c) to.dataset.go = c.id; else if (text.startsWith(group.name)) to.dataset.go = group.id; }
    if (el.matches('.rail-btn')) to.dataset.go = el.dataset.space;
    if (el.matches('.srow.job') && el.dataset.job === job) to.dataset.go = 'projects';
    if (el.matches('button') && /^Merge/.test(text)) to.dataset.go = 'merged';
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
}, { wanted, crews: CREWS.map(({ id, name }) => ({ id, name })), job: JOB.id, group: { id: GROUP.id, name: GROUP.name } });

/**
 * The pages inside the app (an App, the browser it uses), each in its own shadow root, as each was its own page. The
 * browser is a picture that fits its box, so its page is measured in the box's width; `over` is the page once used.
 */
const fill = (html, over) => html.replace(/(<div[^>]*data-page="([\w-]+)"[^>]*>)<\/div>/g, (_all, open, name) => {
  let doc = cinema(fs.readFileSync(path.join(site, 'scripts/app', `${name}.html`), 'utf8'));
  if (name === 'cinema') doc = doc.replace(/<style>[^]*<\/style>/, (css) => css.replace(/(-?[\d.]+)px/g, (_px, n) => `${+(n / 11).toFixed(3)}cqw`));
  doc = doc.replace(/<!doctype html>|<meta[^>]*>/gi, '').replace(/:root/g, ':host').replace(/(^|\n)body\{/g, '$1.page{min-height:100%;').replace(/'Instrument Sans'/g, 'var(--font-sans)')
    .replace(/<\/style>/, `</style><div class="page${over ? ' over' : ''}">`).replace(/\n+/g, '') + '</div>';
  return `${open}<template shadowrootmode="open">${doc}</template></div>`;
});

/** One piece of a screen with the elements it sits in, which keep the app's styles on it and take no room themselves. */
const piece = async (page, selector) => {
  await mark(page);
  return page.evaluate((selector) => {
    const el = document.querySelector(selector);
    let out = el.cloneNode(true);
    // Of a file with a note in it, the lines around the note.
    const lines = [...out.children], pin = lines.findIndex((x) => x.querySelector('.df-pin') || x.matches('.df-pin'));
    if (pin >= 0) lines.forEach((x, i) => { if (i < pin - 3 || i > pin + 2) x.remove(); });
    for (const x of [out, ...out.querySelectorAll('*')]) {
      for (const a of [...x.attributes]) if (/^(aria-(?!current|pressed|selected|expanded)|data-|title|role|name)/.test(a.name) || (a.name === 'id' && !x.closest('svg'))) x.removeAttribute(a.name);
      if (x.matches('button, a, input, [tabindex]')) x.setAttribute('tabindex', '-1');
    }
    for (let up = el.parentElement; up && up.id !== 'root' && up !== document.body; up = up.parentElement) {
      const box = document.createElement(up.tagName);
      box.className = up.className;
      box.style.display = 'contents';
      box.append(out);
      out = box;
    }
    return out.outerHTML;
  }, selector);
};

// Two copies of the app at once: one goes round the chats, one through everything else.
const [s, t] = await Promise.all([0, 1].map(() => stage(app, { width: 1200, height: 740 })));
try {
  const scenes = {};
  /** Keeps what is on the screen as one frame of a story. */
  const keep = async (page, id, name, { words, over = true } = {}) => {
    await mark(page);
    const got = await markup(page, words);
    scenes[id] ??= { side: got.side, before: [...CREWS, GROUP].find((c) => c.id === id)?.before, frames: {} };
    scenes[id].frames[name] = { ...(got.side === scenes[id].side ? {} : { side: got.side }), rest: fill(got.rest, over) };
  };
  const chats = async () => { for (const c of CREWS) {
    const words = c.answers?.map(([a]) => a);
    const take = async (name, state, step = 0) => {
      s.at.step = step;
      await s.crew(c.id, state);
      if (c.app && state === 'done') {
        await s.page.locator('.app-card').click();
        await s.page.getByRole('button', { name: 'Minimize' }).click();
        await s.still();
        await s.page.locator('.app-card iframe').waitFor({ timeout: 4000 }).catch(() => {});
      }
      if (c.browser) await (name === 'idle' || (state === 'working' && !step) ? s.unwatch() : s.watch());
      await keep(s.page, c.id, name, { words, over: state !== 'working' });
    };
    await take('done', 'done');
    if (c.browser) await take('idle', 'done');
    for (let i = 0; i < (c.steps?.length || 1); i++) await take(`working${i}`, 'working', i);
    for (let i = 0; i < (c.answers?.length || 0); i++) await take(`answer${i}`, `answer${i}`);
  } };
  const pieces = {};
  let picture;
  const others = async () => {
    for (const state of ['done', 'working']) { await t.group(state); await keep(t.page, GROUP.id, state); }
    await t.job();
    await keep(t.page, 'projects', 'done');
    t.at.merged = true;
    await t.job();
    await keep(t.page, 'projects', 'merged');
    t.at.merged = false;
    await t.limits();
    pieces.limits = await piece(t.page, '.ut-grid');
    await t.ais('money');
    pieces.ais = await piece(t.page, '.tm-menu');
    await t.crew('movie');
    await t.watch();
    pieces.routines = await piece(t.page, '.rt-panel');
    // With the panel as wide as the page shows it (window.css).
    await t.page.addStyleTag({ content: '.app { --panel-w: 420px !important; }' });
    await t.still();
    picture = await t.page.screenshot({ type: 'jpeg', quality: 84 });
    t.at.ask = true;
    await t.crew('movie');
    pieces.ask = await piece(t.page, '.reply:last-child');
    t.at.ask = false;
    await t.job({ note: true });
    pieces.note = await piece(t.page, '.df-code');
  };
  await Promise.all([chats(), others()]);

  const first = CREWS[0].id;
  const sheetText = css() + '\n' + fs.readFileSync(path.join(site, 'scripts/app/window.css'), 'utf8');
  const files = {
    'public/app/scenes.json': JSON.stringify(Object.fromEntries(Object.entries(scenes).sort(([a], [b]) => (a < b ? -1 : 1)))),
    'public/app/window.css': esbuild.transformSync(sheetText, { loader: 'css', minify: true }).code.trim(),
    'src/lib/app-window.json': JSON.stringify({ first: scenes[first].side + scenes[first].frames.done.rest, ...pieces }),
  };
  const v = createHash('sha256').update(Object.values(files).join('')).digest('hex').slice(0, 10);
  const plain = (md) => md.replace(/^> \[!CHOOSE\] /gm, '').replace(/^> - .*$/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  files['src/lib/app-crew.ts'] = `// Made by \`make app-window\` (scripts/app/capture.mjs) from scripts/app/demo.mjs. Do not edit by hand.
/** Changes with the window's files, so browsers can keep them for good. */
export const APP_WINDOW_V = '${v}';
/** What each story in the window says, for people who can't see it. */
export const APP_SAYS: Record<string, string> = ${JSON.stringify(Object.fromEntries([
    ...CREWS.map((c) => [c.id, `You: ${c.ask} ${c.name}: ${plain(c.reply)}`]),
    [GROUP.id, `You: ${GROUP.ask} ${GROUP.replies.map(([who, text]) => `${CREWS.find((c) => c.id === who).name}: ${plain(text)}`).join(' ')}`],
    ['projects', `You: ${JOB.brief} Recipe app: ${JOB.reply}`],
  ]), null, 2)};`;
  fs.mkdirSync(path.join(site, 'public/app'), { recursive: true });
  fs.writeFileSync(path.join(site, 'src/app/window.jpg'), picture);
  for (const [f, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(site, f), text + '\n');
    console.log(`${f}  ${(text.length / 1024).toFixed(0)} KB, ${(gzipSync(text).length / 1024).toFixed(1)} KB zipped`);
  }
} finally {
  await Promise.all([s.close(), t.close()]);
}
