// Copies the Surfers app into the site: the app's own markup and the part of its styles that markup uses.
//   node scripts/app/capture.mjs <Surfers repo>/app      (make app-window MAC=<Surfers repo>)
// The app must be built first (npm ci && npm run build in its app/ folder). It runs on the fake engine with the made-up
// crew in demo.mjs, so nothing on the page is a drawing of the app and nothing in it is anybody's.
// Writes src/lib/app-window.json (the chat the page opens with, and the pieces further down), src/lib/app-crew.ts (what
// each of them says), src/app/box.png (the message box, for the share card), public/app/window.css (the styles, plus
// window.css here) and public/app/scenes.json (every screen of the landing's three stories, fetched once the page is up).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CREWS, GROUP, HUB, PLAN, cinema } from './demo.mjs';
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

/** What the page leaves out of a chat: the window's own bars and buttons, and the thumbnail of what is open beside it. */
const BARE = 'nav.side, .head, .side-toggle, .aw-head, .main .pills, .stamp, .told, .app:has(.aw) .art-thumb';

/** Notes the rules that `within` uses (its own parts, and what it sits in), except inside `without`. */
async function mark(page, within, without) {
  const hits = await page.evaluate(({ list, within, without }) => {
    const root = document.querySelector(within), html = document.documentElement, was = html.className;
    html.classList.add('side-closed');
    const on = list.map((sel, i) => {
      try { return [...document.querySelectorAll(sel)].some((el) => (el.contains(root) || root.contains(el)) && !(without && el.closest(without))) ? i : -1; } catch { return -1; }
    }).filter((i) => i >= 0);
    html.className = was;
    return on;
  }, { list: rules.map((r) => r.selectors.map(bare).join(', ')), within, without });
  for (const i of hits) used.add(i);
}

function css() {
  const keep = new Set([...used].map((i) => rules[i]));
  rules.forEach((r) => {
    if (!keep.has(r) && !(r.selectors.some((s) => ALWAYS.test(s) && !/[ >]/.test(s)))) return r.remove();
    // The window sits in a shadow root: the app's page is its host, and the app's window-size rules are about the window.
    // An App's frame is a plain box here (withPage), so rules about frames are about that box.
    r.selectors = r.selectors.map((s) => s
      .replace(/^html(\.side-closed|:not\(\.side-closed\)) (?=\S)/, '.app$1 ')
      .replace(/^html(\.[\w-]+|\[[^\]]+\]|:not\([^)]*\))/, ':host($1)')
      .replace(/^(html|:root|body|#root)(?![\w-])/, ':host')
      .replace(/(^|[\s>])iframe(?![\w-])/g, '$1[data-page]')).filter((s) => !/^:host[.:[]/.test(s));
    if (!r.selectors.length) return r.remove();
  });
  // Nothing the page shows of the app scrolls by itself: with the pointer on it, the page has to keep moving.
  sheet.walkDecls(/^overflow/, (d) => { d.value = d.value.replace(/auto|scroll/g, 'hidden'); });
  sheet.walkDecls(/^(overscroll-behavior|content-visibility)/, (d) => d.remove());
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

/** A chat's markup, without what a picture of it can't use: hidden parts, names for screen readers, tips, focus. */
const markup = (page, wanted, made) => page.evaluate(({ wanted, without, made }) => {
  const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 || r.height > 0; };
  const win = document.querySelector('.app');
  const copy = win.cloneNode(true);
  const live = [win, ...win.querySelectorAll('*')];
  const all = [copy, ...copy.querySelectorAll('*')];
  const drop = [];
  live.forEach((el, i) => {
    const to = all[i];
    if (el.closest('svg') && el.tagName !== 'svg') { if (el.tagName === 'title') drop.push(to); return; }
    if (el.matches(without) || ['side-gutter', 'aw-gutter', 'tip-bubble', 'split-gutter', 'mact'].some((c) => el.classList.contains(c)) || getComputedStyle(el).display === 'none' || (el.id === 'side-panel' && !el.matches('.open')) || (!seen(el) && !el.children.length && !el.textContent)) return drop.push(to);
    // An App's frame and the live picture of a browser become a box that capture.mjs fills with that page (fill).
    const live = el.matches('.cm-remote-img');
    if (el.tagName === 'IFRAME' || live) {
      const box = document.createElement('div');
      for (const a of ['class', 'style']) if (el.getAttribute(a)) box.setAttribute(a, el.getAttribute(a));
      box.dataset.page = live ? 'cinema' : made;
      to.replaceWith(box);
      return;
    }
    for (const a of [...to.attributes]) {
      if (/^(aria-(?!current|pressed|selected|expanded)|data-(?!go|page|placeholder|task$)|title|role|id|name|autocomplete|spellcheck|draggable|enterkeyhint)/.test(a.name)) to.removeAttribute(a.name);
    }
    // Nothing in the picture takes the keyboard: the page's own buttons do. Browsers let Tab stop at scrolling boxes too.
    if (el.matches('button, a, input, textarea, [tabindex]') || /auto|scroll/.test(getComputedStyle(el).overflow)) to.setAttribute('tabindex', '-1');
    if (el.matches('textarea, input')) to.setAttribute('readonly', '');
    if (el.isContentEditable && el.hasAttribute('contenteditable')) to.removeAttribute('contenteditable');
  });
  drop.forEach((el) => el.remove());
  // The answers under a question, in order: a click on one shows what comes back (components/ask.tsx reads data-go).
  copy.querySelectorAll('.main button').forEach((b) => { const i = (wanted || []).findIndex((w) => b.textContent.includes(w)); if (i >= 0) b.dataset.go = `.answer${i}`; });
  return { html: copy.innerHTML, style: win.getAttribute('style') || '' };
}, { wanted, made, without: BARE });

/**
 * The pages inside the app (an App, the browser it uses), each in its own shadow root, as each was its own page. The
 * browser is a picture that fits its box, so its page is measured in the box's width; `over` is the page once used.
 */
const fill = (html, over) => html.replace(/(<div[^>]*data-page="([\w-]+)"[^>]*>)<\/div>/g, (_all, open, name) => {
  let doc = cinema(fs.readFileSync(path.join(site, 'scripts/app', `${name}.html`), 'utf8'));
  if (name === 'cinema') doc = doc.replace(/<style>[^]*<\/style>/, (css) => css.replace(/(-?[\d.]+)px/g, (_px, n) => `${+(n / 11).toFixed(3)}cqw`));
  // A page in a piece starts when the piece does (.wait in window.css).
  doc = doc.replace('</style>', '*{animation-play-state:var(--run,running)!important}</style>');
  doc = doc.replace(/@media \((max-width)/g, '@container ($1').replace(/<!doctype html>|<meta[^>]*>/gi, '').replace(/:root/g, ':host').replace(/(^|\n)body\{/g, '$1.page{min-height:100%;').replace(/'Instrument Sans'/g, 'var(--font-sans)')
    .replace(/<\/style>/, `</style><div class="page${over ? ' over' : ''}">`).replace(/\n+/g, '') + '</div>';
  return `${open}<template shadowrootmode="open">${doc}</template></div>`;
});

/** One piece of a screen with the elements it sits in, which keep the app's styles on it and take no room themselves. */
const piece = async (page, selector, { made, over = true } = {}) => {
  await mark(page, selector);
  return fill(await page.evaluate(({ selector, made }) => {
    const el = document.querySelector(selector);
    let out = el.cloneNode(true);
    out.querySelectorAll('iframe, .cm-remote-img').forEach((x) => {
      const box = document.createElement('div');
      box.className = x.className;
      box.dataset.page = x.matches('iframe') ? made : 'cinema';
      x.replaceWith(box);
    });
    // Buttons that only show under the pointer, and the day and times, which the chat on the landing has.
    out.querySelectorAll('.mact, .under, .stamp, [hidden]').forEach((x) => x.remove());
    // What comes in one after another is numbered (window.css).
    for (const list of ['.df-line', '.g-msg', '.chatcol > *']) [...out.querySelectorAll(list), ...(list.startsWith('.chatcol') && out.matches('.chatcol') ? out.children : [])].forEach((x, i) => x.style.setProperty('--i', String(i)));
    for (const x of [out, ...out.querySelectorAll('*')]) {
      for (const a of [...x.attributes]) if (/^(aria-(?!current|pressed|selected|expanded)|data-(?!page)|title|role|name)/.test(a.name) || (a.name === 'id' && !x.closest('svg'))) x.removeAttribute(a.name);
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
  }, { selector, made }), over);
};

// Four copies of the app at once, each through some of the screens.
const copies = await Promise.all([0, 1, 2, 3].map(() => stage(app, { width: 1280, height: 740 })));
try {
  const scenes = {}, pieces = {};
  let style = '', box;
  /** One chat of the landing: what you ask (written into the message box by lib/film.ts), and each screen of the answer. */
  const story = async ({ page, at, crew, watch, still }, id) => {
    at.plan = id === 'plan';
    const c = { ...CREWS.find((x) => x.id === (at.plan ? 'trip' : id)), ...(at.plan ? PLAN : {}) };
    const frames = {};
    scenes[id] = { ask: c.ask, frames };
    const take = async (name, state, step = 0) => {
      at.step = step;
      await crew(c.id, state);
      if (c.app && state !== 'working') {
        await page.locator('.app-card').click();
        await page.getByRole('button', { name: 'Minimize' }).click();
        await still();
        await page.locator('.app-card iframe').waitFor({ timeout: 4000 }).catch(() => {});
      }
      if (name === 'large') await watch({ large: true });
      await mark(page, '.app', BARE);
      const got = await markup(page, c.answers?.map(([a]) => a), c.app?.page);
      style = got.style;
      frames[name] = fill(got.html, state !== 'working');
    };
    await take('done', 'done');
    // Written here once too, for the styles the box has with words in it.
    await page.locator('.main .composer .rich').click();
    await page.keyboard.type(c.ask);
    await page.waitForTimeout(250);
    await mark(page, '.app', BARE);
    await take('working0', 'working');
    if (c.browser) await take('large', 'working', 1);
    for (let i = 0; i < (c.answers?.length || 0); i++) await take(`answer${i}`, `answer${i}`);
  };
  /** What you say, and what is made of it: one piece each, further down the page. */
  const pair = async ({ page }, id, made, how) => {
    pieces[`said-${id}`] = await piece(page, '.main .user-msg');
    if (made) pieces[`made-${id}`] = await piece(page, made, how);
  };
  const [a, b, c, d] = copies;
  await Promise.all([
    (async () => { await story(a, 'plan'); })(),
    (async () => {
      await story(b, 'movie');
      b.at.step = 1;
      await b.crew('movie', 'working');
      await pair(b, 'movie');
      await b.watch({ large: true });
      pieces['made-movie'] = await piece(b.page, '.main > .col', { over: false });
      await b.crew('trip');
      await pair(b, 'trip', '.main .chatcol');
    })(),
    (async () => {
      await story(c, 'money');
      await c.crew('shop');
      await c.page.locator('.app-card').click();
      await c.page.getByRole('button', { name: 'Minimize' }).click();
      await c.still();
      await pair(c, 'shop', '.aw', { made: 'price-watch' });
    })(),
    (async () => {
      await d.hub();
      await pair(d, 'hub');
      await d.job();
      pieces['made-hub'] = await piece(d.page, '.prw');
      await d.group();
      pieces['said-move'] = await piece(d.page, '.g-thread-body .user-msg');
      pieces['made-move'] = await piece(d.page, '.g-thread-body');
      await d.limits();
      pieces.limits = await piece(d.page, '.ut-grid');
      // The share card's message box, with the first question in it.
      d.at.plan = true;
      await d.crew('trip');
      await d.page.locator('.main .composer .rich').click();
      await d.page.keyboard.type(PLAN.ask);
      await d.still();
      box = await d.page.locator('.main .composer').screenshot();
    })(),
  ]);

  const sheetText = css() + '\n' + fs.readFileSync(path.join(site, 'scripts/app/window.css'), 'utf8');
  const files = {
    'public/app/scenes.json': JSON.stringify(Object.fromEntries(Object.entries(scenes).sort())),
    'public/app/window.css': esbuild.transformSync(sheetText, { loader: 'css', minify: true }).code.trim(),
    'src/lib/app-window.json': JSON.stringify({ style, plan: scenes.plan.frames.done, ...Object.fromEntries(Object.entries(pieces).sort()) }),
  };
  const v = createHash('sha256').update(Object.values(files).join('')).digest('hex').slice(0, 10);
  const plain = (md) => md.replace(/^> \[!CHOOSE\] /gm, '').replace(/^> - .*$/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  files['src/lib/app-crew.ts'] = `// Made by \`make app-window\` (scripts/app/capture.mjs) from scripts/app/demo.mjs. Do not edit by hand.
/** Changes with the app's files, so browsers can keep them for good. */
export const APP_WINDOW_V = '${v}';
/** What each part of the app on the page says, for people who can't see it. */
export const APP_SAYS: Record<string, string> = ${JSON.stringify(Object.fromEntries([
    ...CREWS.filter((c) => /movie|shop|trip|money/.test(c.id)).map((c) => [c.id, `You: ${c.ask} ${c.name}: ${plain(c.reply)}`]),
    ['plan', `You: ${PLAN.ask} Lisbon trip: ${plain(PLAN.reply)}`],
    [GROUP.id, `You: ${GROUP.ask} ${GROUP.replies.map(([who, text]) => `${CREWS.find((c) => c.id === who).name}: ${plain(text)}`).join(' ')}`],
    ['hub', `You: ${HUB.ask} Recipe app: ${plain(HUB.reply)} ${plain(HUB.ready)}`],
  ]), null, 2)};`;
  fs.mkdirSync(path.join(site, 'public/app'), { recursive: true });
  fs.writeFileSync(path.join(site, 'src/app/box.png'), box);
  for (const [f, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(site, f), text + '\n');
    console.log(`${f}  ${(text.length / 1024).toFixed(0)} KB, ${(gzipSync(text).length / 1024).toFixed(1)} KB zipped`);
  }
} finally {
  await Promise.all(copies.map((x) => x.close()));
}
