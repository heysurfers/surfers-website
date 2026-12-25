// Starts the real Surfers app (a built copy of its app/ folder) on its fake engine in a throwaway folder, with the
// made-up crew from demo.mjs on top. No AI, no account and nothing of yours: HOME points at the throwaway folder.
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CREWS, GROUP, JOB, NOW, PROJECTS, cinema, dress } from './demo.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** playwright-core, from this repo, or from the folder PLAYWRIGHT names. Not a dependency: only `make app-window` needs it. */
function playwright() {
  for (const from of [process.env.PLAYWRIGHT && path.join(process.env.PLAYWRIGHT, 'x.js'), import.meta.url].filter(Boolean)) {
    for (const name of ['playwright-core', 'playwright']) try { return createRequire(from)(name); } catch {}
  }
  throw new Error('This needs Playwright once: npm i --no-save playwright-core');
}

export async function stage(app, { width = 1240, height = 780, scale = 2, scheme = 'light' } = {}) {
  const { routeScene } = await import(pathToFileURL(path.join(app, 'test/scene-route.mjs')));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'surfers-window-'));
  const home = path.join(root, 'home');
  fs.mkdirSync(home);
  const repo = (name) => {
    const dir = path.join(home, name);
    const git = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'ignore' });
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'README.md'), '# Demo\n');
    git('init', '-q', '-b', 'main'); git('add', '.');
    git('-c', 'user.name=Demo', '-c', 'user.email=demo@example.com', 'commit', '-q', '-m', 'Start');
    return dir;
  };
  const port = 8600 + Math.floor(Math.random() * 300);
  const base = `http://127.0.0.1:${port}`;
  const env = { PATH: process.env.PATH, HOME: home, SURFERS_ENGINE: 'fake', SURFERS_DATA_DIR: path.join(root, 'data'), SURFERS_PORT: String(port), SURFERS_TOKEN: 'demo', SURFERS_FILE_SECRETS: '1' };
  const server = spawn(process.execPath, ['dist/server/main.js'], { cwd: app, env, stdio: ['pipe', 'pipe', 'inherit'] });
  await new Promise((r) => server.stdout.on('data', (d) => String(d).includes('Open:') && r()));
  const post = async (url, body) => {
    const r = await fetch(base + url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-surfers-token': 'demo' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`${url}: ${await r.text()}`);
    return r.json();
  };
  const ids = { group: 'move' };
  for (const c of [...CREWS].reverse()) ids[c.id] = (await post('/api/projects', { name: c.name, avatar: c.avatar })).id;
  for (const p of [...PROJECTS].reverse()) ids[p.id] = (await post('/api/projects', { name: p.name, avatar: p.avatar, folders: [repo(p.repo)] })).id;

  const browser = await playwright().chromium.launch({ channel: process.env.BROWSER || 'chrome', args: ['--use-mock-keychain'] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: scheme, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.clock.setFixedTime(NOW);
  const at = { crew: CREWS[0].id, state: 'done', step: 0, merged: false, ask: false };
  await routeScene(page, (s) => dress(s, ids, at));
  const appPage = (name) => fs.readFileSync(path.join(HERE, name), 'utf8');
  await page.route('**/api/projects/*/files/**', (r) => r.fulfill({ contentType: 'text/html', body: appPage(new URL(r.request().url()).pathname.split('/').pop()) }));
  // The browser it watches: a picture of cinema.html, and every AI the app knows connected.
  const shot = await context.newPage();
  await shot.setViewportSize({ width: 1100, height: 690 });
  await shot.setContent(cinema(appPage('cinema.html')));
  const image = (await shot.screenshot({ type: 'jpeg', quality: 80, scale: 'css' })).toString('base64');
  await shot.close();
  await page.route('**/api/computers/mac/frame**', (r) => r.fulfill({ json: { image, width: 1100, height: 690, mime: 'image/jpeg' } }));
  await page.route('**/api/computers', (r) => r.fulfill({ json: { docker: { state: 'missing' }, local: [], mac: { id: 'mac', name: 'My browser', image: 'chromium', location: 'mac', browser: 'Google Chrome', browserId: 'com.google.Chrome', browsers: [{ id: 'com.google.Chrome', name: 'Google Chrome', tested: true }], signedIn: true, state: 'running', active: { queued: [] } } } }));
  await page.route('**/api/agents', async (r) => { const j = await (await r.fetch()).json(); for (const a of j.agents) a.ready = a.id !== 'gemini'; await r.fulfill({ json: j }); });
  const files = JOB.files.map(({ path, added, removed, status }) => ({ path, added, removed, status }));
  const changes = { taskId: JOB.id, folderName: 'recipe-app', branch: JOB.pr.branch, baseBranch: 'main', files, source: 'copy' };
  const sum = (k) => files.reduce((n, f) => n + f[k], 0);
  const checks = ['Tests', 'Types and lint'].map((name, i) => ({ id: `c${i}`, name, app: 'GitHub Actions', state: 'pass', startedAt: NOW - 200_000, finishedAt: NOW - 120_000 }));
  const answer = (r) => {
    const u = new URL(r.request().url());
    if (u.pathname.endsWith('/file')) return r.fulfill({ json: { diff: JOB.files.find((f) => f.path === u.searchParams.get('path'))?.diff || '' } });
    if (u.pathname.endsWith('/changes')) return r.fulfill({ json: u.pathname.includes('/prs/') ? changes : { taskId: JOB.id, repos: [changes] } });
    if (u.pathname.endsWith('/details')) return r.fulfill({ json: { prId: 'pr-42', body: JOB.brief, createdAt: NOW - 240_000, additions: sum('added'), deletions: sum('removed'), changedFiles: files.length, commits: 2, checks, reviews: [], comments: [], at: NOW } });
    if (u.pathname.endsWith('/checks')) return r.fulfill({ json: { checks } });
    return r.fulfill({ json: {} });
  };
  await page.route(`**/api/tasks/${JOB.id}/**`, answer);
  await page.route('**/api/prs/**', answer);
  const still = async () => { await page.mouse.move(2, height - 2); await wait(500); };
  return {
    page, at, still,
    /** Shows one crew member's chat in one state: 'working', 'done' or 'answer0', 'answer1'… */
    async crew(id, state = 'done') {
      Object.assign(at, { crew: id, state });
      await page.goto(`${base}/?t=demo`);
      await page.locator('.rail-btn[data-space="crews"]').click();
      await page.locator('.prow', { hasText: CREWS.find((c) => c.id === id).name }).first().click();
      await still();
    },
    /** Opens the side panel beside a chat that uses the browser, on its live picture. */
    async watch() {
      if (!(await page.locator('.panel.open').count())) await page.locator('.head-pill').click();
      const tab = page.locator('[data-computer-button]');
      if (!(await page.locator('.cm-remote-img').count()) && await tab.count()) await tab.click();
      await page.locator('.cm-remote-img').waitFor();
      await still();
    },
    async unwatch() {
      if (await page.locator('.panel.open').count()) await page.locator('.head-pill').click();
      await still();
    },
    /** Shows how close each plan is to its limit: Settings, Usage. */
    async limits() {
      Object.assign(at, { crew: CREWS[0].id, state: 'done' });
      await page.goto(`${base}/?t=demo`);
      await page.keyboard.press('Meta+,');
      await page.getByRole('button', { name: 'Usage', exact: true }).first().click();
      await page.locator('.ut-grid').waitFor();
      await still();
    },
    /** Opens the list of AIs a crew member can run on. */
    async ais(id) {
      await this.crew(id);
      await page.locator('.model-chip').click();
      await page.getByText('All AIs').click();
      await page.locator('.tm-ais').waitFor();
      await still();
    },
    /** Shows the group with its thread open: 'working' or 'done'. */
    async group(state = 'done') {
      Object.assign(at, { crew: GROUP.id, state });
      await page.goto(`${base}/?t=demo`);
      await page.locator('.rail-btn[data-space="crews"]').click();
      await page.getByRole('button', { name: new RegExp(`^${GROUP.name}`) }).first().click();
      const thread = page.locator('.g-thread-body');
      await still();
      if (!(await thread.isVisible())) await page.locator('.g-replies').last().click();
      await thread.waitFor();
      await still();
    },
    /** Shows Projects with the demo job open and its changes beside it; `note` leaves a note on one line. */
    async job({ note = false } = {}) {
      Object.assign(at, { crew: CREWS[0].id, state: 'done' });
      await page.goto(`${base}/?t=demo`);
      await page.locator('.rail-btn[data-space="projects"]').click();
      await page.locator(`.srow.job[data-job="${JOB.id}"]`).click();
      await page.locator('.task-panel').waitFor();
      await page.getByRole('button', { name: 'Changes', exact: true }).click();
      if (at.merged) await page.locator('.prw-tab', { hasText: `#${JOB.pr.number}` }).click();
      if (!note) return still();
      const line = page.locator('.df-line', { hasText: JOB.note.line }).first();
      await line.click();
      await page.locator('.df-notebox textarea').fill(JOB.note.text);
      await page.getByRole('button', { name: 'Add note' }).click();
      await still();
    },
    /** The demo state as the app serves it, for the iPhone app's screens (phone.mjs). */
    state: () => page.evaluate(async () => (await fetch('/api/state', { headers: { 'x-surfers-token': 'demo' } })).json()),
    async close() { await browser.close(); server.kill(); },
  };
}
