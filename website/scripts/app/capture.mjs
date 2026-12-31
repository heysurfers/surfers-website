// Copies the Surfers app window into the site: the app's own markup and the part of its styles that markup uses.
//   node scripts/app/capture.mjs <Surfers repo>/app      (make app-window MAC=<Surfers repo>)
// The app must be built first (npm ci && npm run build in its app/ folder). It runs on the fake engine with the made-up
// crew in demo.mjs, so nothing on the page is a drawing of the app and nothing in it is anybody's.
// Writes src/lib/app-window.json (the two windows the page opens with, and the smaller pieces further down), src/lib/app-crew.ts
// (each story's words), src/app/window.jpg (the same window for the share card), public/app/window.css (the styles, plus window.css here) and public/app/scenes.json (every frame
// of every story, fetched once the page is up).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { BESIDE, CREWS, GROUP, HUB, JOB, PLAN, PROJECTS, cinema } from './demo.mjs';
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
  // As it is, and with its sidebar closed: further down the page the window has none.
  const hits = await page.evaluate((list) => {
    const html = document.documentElement, on = () => list.map((sel, i) => { try { return document.querySelector(sel) ? i : -1; } catch { return -1; } }).filter((i) => i >= 0);
    const open = on();
    html.classList.add('side-closed');
    const closed = on();
    html.classList.remove('side-closed');
    return [...open, ...closed];
  }, rules.map((r) => r.selectors.map(bare).join(', ')));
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
const markup = (page, wanted, made) => page.evaluate(({ wanted, go, made }) => {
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
      box.dataset.page = live ? 'cinema' : made;
      to.replaceWith(box);
      return;
    }
    // Where a click goes (app-window.tsx reads data-go).
    const text = el.textContent.trim();
    if (el.matches('.prow')) { const name = el.querySelector('.prow-name')?.textContent.trim(); if (go[name]) to.dataset.go = go[name]; }
    if (el.matches('.wrow button')) to.dataset.go = text === 'Changes' ? 'code' : text === 'Merge' ? '.merged' : el.closest('.answers') ? '.answered' : '';
    else if (el.matches('button') && /^Merge/.test(text)) to.dataset.go = '.merged';
    for (const a of [...to.attributes]) {
      if (/^(aria-(?!current|pressed|selected|expanded)|data-(?!go|page|placeholder|task$)|title|role|id|name|autocomplete|spellcheck|draggable|enterkeyhint)/.test(a.name) || (a.name === 'data-go' && !a.value)) to.removeAttribute(a.name);
    }
    // Nothing in the picture takes the keyboard: the page's own buttons do. Browsers let Tab stop at scrolling boxes too.
    if (el.matches('button, a, input, textarea, [tabindex]') || /auto|scroll/.test(getComputedStyle(el).overflow)) to.setAttribute('tabindex', '-1');
    if (el.matches('textarea, input')) to.setAttribute('readonly', '');
    if (el.isContentEditable && el.hasAttribute('contenteditable')) to.removeAttribute('contenteditable');
  });
  drop.forEach((el) => el.remove());
  // The answers under a question, in order.
  copy.querySelectorAll('.main button').forEach((b) => { const i = (wanted || []).findIndex((w) => b.textContent.includes(w)); if (i >= 0) b.dataset.go = `.answer${i}`; });
  const side = copy.querySelector('nav.side');
  const html = side.outerHTML;
  side.remove();
  return { side: html, rest: copy.innerHTML, style: win.getAttribute('style') || '' };
}, { wanted, made, go: Object.fromEntries([...CREWS, GROUP].map(({ id, name }) => [name, id === 'trip' ? 'plan' : id]).concat([[PROJECTS[0].name, 'hub']])) });

/**
 * The pages inside the app (an App, the browser it uses), each in its own shadow root, as each was its own page. The
 * browser is a picture that fits its box, so its page is measured in the box's width; `over` is the page once used.
 */
const fill = (html, over) => html.replace(/(<div[^>]*data-page="([\w-]+)"[^>]*>)<\/div>/g, (_all, open, name) => {
  let doc = cinema(fs.readFileSync(path.join(site, 'scripts/app', `${name}.html`), 'utf8'));
  if (name === 'cinema') doc = doc.replace(/<style>[^]*<\/style>/, (css) => css.replace(/(-?[\d.]+)px/g, (_px, n) => `${+(n / 11).toFixed(3)}cqw`));
  doc = doc.replace(/@media \((max-width)/g, '@container ($1').replace(/<!doctype html>|<meta[^>]*>/gi, '').replace(/:root/g, ':host').replace(/(^|\n)body\{/g, '$1.page{min-height:100%;').replace(/'Instrument Sans'/g, 'var(--font-sans)')
    .replace(/<\/style>/, `</style><div class="page${over ? ' over' : ''}">`).replace(/\n+/g, '') + '</div>';
  return `${open}<template shadowrootmode="open">${doc}</template></div>`;
});

/** One piece of a screen with the elements it sits in, which keep the app's styles on it and take no room themselves. */
const piece = async (page, selector, made) => {
  await mark(page);
  return fill(await page.evaluate(({ selector, made }) => {
    const el = document.querySelector(selector);
    let out = el.cloneNode(true);
    out.querySelectorAll('iframe, .cm-remote-img').forEach((x) => {
      const box = document.createElement('div');
      box.className = x.className;
      box.dataset.page = x.matches('iframe') ? made : 'cinema';
      x.replaceWith(box);
    });
    // Of a file with a note in it, the lines around the note.
    const lines = [...out.querySelectorAll('.df-line, .df-gap, .df-pin')], at = lines.findIndex((x) => x.matches('.df-pin'));
    if (at >= 0) {
      lines.forEach((x, i) => { if (i < at - 6 || i > at + 3) x.remove(); });
      out.querySelectorAll('.df-b').forEach((x) => { if (!x.children.length) x.remove(); });
    }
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
  }, { selector, made }), true);
};

// Four copies of the app at once, each through some of the screens.
const copies = await Promise.all([0, 1, 2, 3].map(() => stage(app, { width: 1280, height: 740 })));
try {
  const scenes = {}, pieces = {};
  let style = '';
  /** Keeps what is on the screen as one frame of a story. */
  const keep = async (page, id, name, { words, over = true, ask, made } = {}) => {
    await mark(page);
    const got = await markup(page, words, made);
    scenes[id] ??= { side: got.side, frames: {} };
    style = got.style;
    scenes[id].frames[name] = { ...(got.side === scenes[id].side ? {} : { side: got.side }), rest: fill(got.rest, over) };
    if (!ask) return;
    // The film writes the question into the message box. Written here once too, for the styles the box has with words in it.
    scenes[id].frames[name].typed = ask;
    await page.locator('.main .composer .rich').click();
    await page.keyboard.type(ask);
    await page.waitForTimeout(250);
    await mark(page);
    await page.keyboard.press('Meta+a');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(400);
  };
  const chats = async (s, mine) => { for (const id of mine) {
    s.at.plan = id === 'plan';
    const c = { ...CREWS.find((x) => x.id === (s.at.plan ? 'trip' : id)), ...(s.at.plan ? PLAN : {}) };
    const words = c.answers?.map(([a]) => a);
    const take = async (name, state, step = 0) => {
      s.at.step = step;
      await s.crew(c.id, state);
      if (c.app && state !== 'working') {
        await s.page.locator('.app-card').click();
        await s.page.getByRole('button', { name: 'Minimize' }).click();
        await s.still();
        await s.page.locator('.app-card iframe').waitFor({ timeout: 4000 }).catch(() => {});
      }
      if (c.browser && name !== 'idle' && !(state === 'working' && !step)) await s.watch({ large: name === 'large' });
      await keep(s.page, id, name, { words, made: c.app?.page, over: state !== 'working', ask: name === (c.browser ? 'idle' : 'done') && c.ask });
      if (name === (c.browser ? 'working1' : 'done') && (c.app || c.browser)) {
        pieces[`made-${id}`] = await piece(s.page, c.browser ? '.panel-in' : '.aw', c.app?.page);
        pieces[`said-${id}`] = await piece(s.page, '.main .user-msg');
      }
    };
    await take('done', 'done');
    if (c.browser) await take('idle', 'done');
    for (let i = 0; i < (c.steps?.length || 1); i++) await take(`working${i}`, 'working', i);
    if (c.browser) await take('large', 'working', 1);
    for (let i = 0; i < (c.answers?.length || 0); i++) await take(`answer${i}`, `answer${i}`);
  } };
  let picture;
  const hub = async (t) => {
    for (const [name, n] of [['done', 4], ['idle', 0], ['working0', 1], ['split', 2], ['answered', 3], ['merged', 5]]) {
      await t.hub(n);
      await keep(t.page, 'hub', name, { ask: name === 'idle' && HUB.ask });
      if (name !== 'done') continue;
      picture = await t.page.screenshot({ type: 'jpeg', quality: 88 });
      pieces['made-hub'] = await piece(t.page, '.work');
      pieces['said-hub'] = await piece(t.page, '.main .user-msg');
    }
  };
  const others = async (t) => {
    for (const state of ['done', 'working']) { await t.group(state); await keep(t.page, GROUP.id, state, { ask: state === 'done' && GROUP.ask }); }
    pieces['made-move'] = await piece(t.page, '.g-thread-body');
    await t.job();
    await keep(t.page, 'code', 'done');
    t.at.merged = true;
    await t.job();
    await keep(t.page, 'code', 'merged');
    t.at.merged = false;
    await t.limits();
    pieces.limits = await piece(t.page, '.ut-grid');
    await t.ais('money');
    pieces.ais = await piece(t.page, '.tm-menu');
    await t.routines('movie');
    pieces.routines = await piece(t.page, '.rt-panel');
    await t.beside('trip', BESIDE.later);
    pieces.beside = await piece(t.page, '.main .dock');
    pieces.emoji = await piece(t.page, '.main .user-msg:last-of-type');
    t.at.ask = true;
    await t.crew('movie');
    pieces.ask = await piece(t.page, '.reply:last-child');
    t.at.ask = false;
    await t.job({ note: true });
    pieces.note = await piece(t.page, '.df-code');
  };
  const [a, b, c, d] = copies;
  await Promise.all([chats(a, ['movie', 'shop']), chats(b, ['trip', 'money', 'home', 'plan']), hub(c), others(d)]);

  const sheetText = css() + '\n' + fs.readFileSync(path.join(site, 'scripts/app/window.css'), 'utf8');
  const files = {
    'public/app/scenes.json': JSON.stringify(Object.fromEntries(Object.entries(scenes).sort(([a], [b]) => (a < b ? -1 : 1)))),
    'public/app/window.css': esbuild.transformSync(sheetText, { loader: 'css', minify: true }).code.trim(),
    'src/lib/app-window.json': JSON.stringify({ style, hub: scenes.hub.side + scenes.hub.frames.done.rest, plan: scenes.plan.side + scenes.plan.frames.done.rest, movie: scenes.movie.side + scenes.movie.frames.done.rest, ...pieces }),
  };
  const v = createHash('sha256').update(Object.values(files).join('')).digest('hex').slice(0, 10);
  const plain = (md) => md.replace(/^> \[!CHOOSE\] /gm, '').replace(/^> - .*$/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  files['src/lib/app-crew.ts'] = `// Made by \`make app-window\` (scripts/app/capture.mjs) from scripts/app/demo.mjs. Do not edit by hand.
/** Changes with the window's files, so browsers can keep them for good. */
export const APP_WINDOW_V = '${v}';
/** What each story in the window says, for people who can't see it. */
export const APP_SAYS: Record<string, string> = ${JSON.stringify(Object.fromEntries([
    ...CREWS.map((c) => [c.id, `You: ${c.ask} ${c.name}: ${plain(c.reply)}`]),
    ['plan', `You: ${PLAN.ask} Lisbon trip: ${plain(PLAN.reply)}`],
    [GROUP.id, `You: ${GROUP.ask} ${GROUP.replies.map(([who, text]) => `${CREWS.find((c) => c.id === who).name}: ${plain(text)}`).join(' ')}`],
    ['code', `You: ${JOB.brief} Recipe app: ${JOB.reply}`],
    ['hub', `You: ${HUB.ask} Recipe app: ${plain(HUB.reply)} ${plain(HUB.ready)}`],
  ]), null, 2)};`;
  fs.mkdirSync(path.join(site, 'public/app'), { recursive: true });
  fs.writeFileSync(path.join(site, 'src/app/window.jpg'), picture);
  for (const [f, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(site, f), text + '\n');
    console.log(`${f}  ${(text.length / 1024).toFixed(0)} KB, ${(gzipSync(text).length / 1024).toFixed(1)} KB zipped`);
  }
} finally {
  await Promise.all(copies.map((x) => x.close()));
}
