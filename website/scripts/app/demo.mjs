// The made-up crew, chats and code the website's app window shows. Nothing here is real: no names, no accounts, no paths.
// capture.mjs puts it on top of a fresh Surfers running on its fake engine, so the app itself draws every pixel.

/** The clock on the window: a Tuesday morning. */
export const NOW = new Date(2027, 1, 16, 9, 41).getTime();
const MIN = 60_000;
const DAY = 86_400_000;

/** The made-up cinema's address. */
export const SITE = 'lighthousecinema.example';

/** The crew you chat with: what you ask, what it does about it, what it says, and what your answers get you. */
export const CREWS = [
  {
    id: 'movie', name: 'Movie night', avatar: 'siamese', line: 'Row G is in the basket', before: 'The Long Swell opens on Friday', ago: 2, ai: ['grok', 'grok-4.6'],
    ask: 'Two seats together for Saturday’s IMAX, somewhere in the middle.',
    steps: ['Opening lighthousecinema.example', 'Picking two seats in the middle'],
    browser: 'cinema',
    reply: `Row G, seats 8 and 9, Saturday at **7:30 pm**. They’re in the basket and I stopped at the payment page.

> [!CHOOSE] Take them?
> - Open it in Chrome
> - Try the 9:45 instead`,
    answers: [
      ['Open it in Chrome', 'It’s in front of you now. The last click is yours.'],
      ['Try the 9:45 instead', 'On it. I’ll swap them if row F still has two in the middle.'],
    ],
  },
  {
    id: 'shop', name: 'Shopping list', avatar: 'maine-coon', line: 'The desk lamp dropped to $39', before: 'Oat milk and rice are on the list', ago: 14, ai: ['codex', 'gpt-6.2-sol'],
    steps: ['Building Price watch'],
    ask: 'Watch these for me: the oak desk lamp, the trail shoes in 42 and the coffee grinder. Tell me when one drops.',
    reply: 'I made you a **Price watch** App and I check it every morning. Good timing: the lamp just went from $59 to **$39**, its lowest since October.',
    app: { title: 'Price watch', icon: '🏷️', page: 'price-watch' },
  },
  {
    id: 'trip', name: 'Lisbon trip', avatar: 'orange-tabby', line: 'Three flights under $900', before: 'Your passport is good until 2031', ago: 48, ai: ['claude', 'claude-opus-5-5'],
    ask: 'Find flights to Lisbon in March. One stop is fine.',
    steps: ['Checking what you can spend', 'Comparing flights'],
    asks: ['money', 'What can we spend on flights to Lisbon in March?', 'Up to $900 return. That keeps March on budget.'],
    reply: `Three flights under $900, cheapest first:

1. **$742** · Tue 9 March, one stop in Madrid
2. **$798** · Wed 10 March, one stop in Paris
3. **$861** · Sat 13 March, one stop in London

> [!CHOOSE] Want me to keep an eye on one?
> - Watch the $742 one
> - Watch all three
> - No, just the list`,
    answers: [
      ['Watch the $742 one', 'Watching it. I’ll check every morning at 8 and message you if the price moves or the seats run low.'],
      ['Watch all three', 'Watching all three. I’ll check every morning at 8 and only message you when one drops.'],
      ['No, just the list', 'Done. The list stays here whenever you want it.'],
    ],
  },
  {
    id: 'money', name: 'Money', avatar: 'british-shorthair', line: 'Food is $96 up on last month', before: 'Rent went out on the 1st', ago: 130, ai: ['antigravity', 'gemini-4-neon'],
    ask: 'How much did I spend on food this month?',
    app: { title: 'Food this month', icon: '🍜', page: 'spending', first: true },
    reply: `**$412** so far, $96 more than this time last month.

Most of the jump is weekday delivery: 11 orders, up from 4. Groceries barely moved.

> [!CHOOSE] Set a limit?
> - Nudge me at $500
> - Fine for now`,
    answers: [
      ['Nudge me at $500', 'Okay. I’ll tell you when food passes $400, $450 and $500.'],
      ['Fine for now', 'Got it. You’ll get the same summary at the end of the month.'],
    ],
  },
  {
    id: 'home', name: 'Home admin', avatar: 'abyssinian', line: 'Car insurance renews on 14 March', before: 'The boiler was serviced in January', ago: 1500,
    ask: 'When does the car insurance renew? See if there’s a better deal.',
    reply: `It renews on **14 March** at $1,284 a year. Two quotes for the same cover are cheaper: **$1,092** and **$1,140**.

> [!CHOOSE] What should I do?
> - Compare them side by side
> - Remind me a week before`,
    answers: [
      ['Compare them side by side', 'On it. You’ll have one page with the cover, the excess and the price of all three.'],
      ['Remind me a week before', 'Set for 7 March at 9 am, with both quotes checked again that morning.'],
    ],
  },
];

/** Lisbon trip on another day (at.plan): the week, on a map. */
export const PLAN = {
  ask: 'Plan our week in Lisbon. We like food, trams and the sea.',
  steps: ['Drawing the map'],
  reply: 'Your week is on the map: one part of town a day, and dinner by the water. It’s an **App**, so it changes when your plans do.',
  app: { title: 'Lisbon', icon: '🗺️', page: 'lisbon' },
  asks: undefined, answers: undefined,
};

/** A chat with three of them in it, planning together. */
export const GROUP = {
  id: 'move', name: 'House move', before: 'The new place is ready on 28 March', ago: 25, members: ['home', 'money', 'shop'],
  ask: 'We move on 28 March. Plan it together and keep it under $1,500.',
  replies: [
    ['home', 'Three movers quoted. **$640** on a weekday, $820 on the Saturday.'],
    ['money', 'Weekday it is. That leaves $860 for boxes, cleaning and the van.'],
    ['shop', 'Boxes, tape and blankets come to **$74**. They arrive on 21 March.'],
    ['money', 'All in: **$1,214**. You’re $286 under.'],
  ],
};

/** How much of each plan is used. Grok's program reports no limits, so the app says that. */
export const PLANS = {
  claude: { session: { pct: 38, resetsAt: NOW + 2.6 * 3_600_000 }, week: { pct: 54, resetsAt: NOW + 3 * DAY }, checkedAt: NOW },
  codex: { session: { pct: 22, resetsAt: NOW + 3.4 * 3_600_000 }, week: { pct: 61, resetsAt: NOW + 4 * DAY }, checkedAt: NOW },
  antigravity: { models: [{ name: 'Argon', window: 'session', pct: 12, resetsAt: NOW + 4.1 * 3_600_000 }, { name: 'Claude & GPT', window: 'session', pct: 45, resetsAt: NOW + 4.1 * 3_600_000 }], checkedAt: NOW },
};

/** What runs by itself. */
export const ROUTINES = [
  ['movie', 'What’s new this week', { kind: 'weekly', daysOfWeek: [5], hour: 17, minute: 0 }],
  ['movie', 'Check for early screenings', { kind: 'daily', hour: 8, minute: 0 }],
];

/** The live picture of the browser: a made-up cinema, 1100 x 690. */
export const cinema = (html) => html.replace('<!--seats-->', Array.from({ length: 96 }, (_, n) => {
  const r = n >> 4, c = n % 16, mine = r === 4 && (c === 7 || c === 8);
  return `<i class="${mine ? `mine s${c - 6}` : (r * 7 + c * 5 + (r * c) % 6) % 4 === 0 && !(r === 4 && c > 5 && c < 10) ? 'gone' : ''}"></i>`;
}).join(''));

/** Recipe app's own chat: you say what you want, it splits it into tasks, and the Work column shows them (at.hub, 0 to 5). */
export const HUB = {
  ask: 'Let people change the servings on a recipe, and import one from a photo.',
  step: 'Splitting it into tasks',
  reply: 'That’s two tasks, so they run side by side, each in its own copy of the repo.',
  ready: '**Scale recipes** is ready. Every amount follows the servings now, and all 42 tests pass.',
  merged: 'Merged. **Import from a photo** still reads handwriting badly, so it’s trying again.',
  now: { 'j-offline': 'Keeping ticked items for a day', 'j-scale': 'Adding the stepper', 'j-photo': 'Reading a photo of a recipe card' },
};

/** What you say to Lisbon trip while it is still busy, and what it says back (at.state 'beside'). */
export const BESIDE = {
  job: 'Comparing 214 flights',
  note: 'Nothing before 8 am, please.',
  emoji: '👍',
  later: 'Then find a hotel',
};

/** The projects, each a crew member with a code folder, and their jobs. */
export const PROJECTS = [
  {
    id: 'recipes', name: 'Recipe app', avatar: 'silver-tabby', repo: 'recipe-app',
    jobs: [
      ['j-offline', 'Offline shopping list', 'needs', 9],
      ['j-photo', 'Import from a photo', 'working', 3],
      ['j-scale', 'Scale recipes', 'ready', 4],
      ...Array.from({ length: 12 }, (_, i) => [`j-done${i}`, `Done ${i + 1}`, 'done', 2000 + i * 900]),
    ],
  },
  {
    id: 'tides', name: 'Tides API', avatar: 'bengal', repo: 'tides-api',
    jobs: [
      ['j-cache', 'Cache the tide tables', 'working', 6],
      ['j-deps', 'Bump dependencies', 'ready', 65],
    ],
  },
  { id: 'folio', name: 'Portfolio', avatar: 'calico', repo: 'portfolio', jobs: [['j-img', 'Faster images', 'ready', 190]] },
];

/** The job the Projects window has open: what was asked, what it did, and what it changed. */
export const JOB = {
  id: 'j-scale',
  brief: 'Let people change the servings on a recipe and scale every ingredient to match.',
  checklist: ['Add a servings stepper', 'Scale each ingredient', 'Keep the choice per recipe', 'Test it at 1, 2 and 12 servings'],
  reply: 'Done. Every recipe has a servings stepper now, and the amounts follow it. Your choice is kept per recipe. All 42 tests pass.',
  merged: 'Merged. It’s on main, and the branch is tidied up.',
  next: [
    { label: 'Merge #42', line: 'Checks passed', recommended: true },
    { label: 'Show me at 12 servings', line: 'Takes a screenshot' },
  ],
  pr: { number: 42, url: 'https://github.com/example/recipe-app/pull/42', branch: 'feature/scale-recipes' },
  note: { line: 'i.qty * by', text: 'Round to the nearest quarter. Nobody measures 0.37 cups.' },
  files: [
    {
      path: 'src/Ingredients.tsx', added: 6, removed: 2, status: 'M',
      diff: `@@ -1,14 +1,17 @@
 import { useRecipe } from './store';
+import { Stepper } from './ui';
 
 export function Ingredients() {
   const r = useRecipe();
+  const by = r.servings / r.base;
 
   return (
     <ul>
+      <Stepper recipe={r} />
       {r.items.map((i) => (
-        <Row i={i} qty={i.qty} />
+        <Row i={i} qty={i.qty * by} />
       ))}
     </ul>
   );
 }
@@ -22,7 +25,8 @@ function Row()
   return (
     <li>
-      {qty} {i.unit} {i.name}
+      <b>{qty} {i.unit}</b>
+      <span>{i.name}</span>
     </li>
   );
`,
    },
    {
      path: 'src/store.ts', added: 4, removed: 0, status: 'M',
      diff: `@@ -8,6 +8,10 @@ export const useRecipe = create((set) => ({
   items: [],
   base: 4,
+  servings: 4,
+  serve: (servings) => {
+    set({ servings });
+  },
   load: async (id) => {
     set(await fetchRecipe(id));
   },
`,
    },
  ],
};

/** Puts the crew above on top of the app's state. `ids` maps our ids to the app's; `at` says which chat is in which state. */
export function dress(s, ids, at) {
  const project = (id) => s.projects.find((p) => p.id === ids[id]);
  s.messages = [];
  s.tasks = [];
  s.usage = PLANS;
  for (const one of CREWS) {
    const c = at.plan && one.id === 'trip' ? { ...one, ...PLAN } : one;
    const p = project(c.id);
    const state = at.crew === c.id ? at.state : 'done';
    p.lastActivity = NOW - c.ago * MIN;
    p.lastLine = state === 'working' ? c.before : c.line;
    p.seenAt = NOW;
    p.leadBusy = state === 'working';
    p.leadStep = p.leadBusy ? c.steps?.[at.step || 0] || '' : '';
    [p.agent, p.model] = c.ai || ['claude', 'claude-sonnet-5-5'];
    if (c.browser) p.computer = 'mac:browser';
    const say = (n, role, text, ago, more = {}) => s.messages.push({ id: `${c.id}-${n}`, projectId: p.id, role, text, at: NOW - ago * MIN, ...(role === 'user' ? { delivery: 'read' } : {}), ...more });
    say(1, 'user', c.ask, c.ago + 4);
    const talk = c.asks && { id: `talk-${c.id}`, side: 'asker', fromId: p.id, fromName: c.name, toId: ids[c.asks[0]], toName: CREWS.find((x) => x.id === c.asks[0]).name, ask: c.asks[1] };
    if (state === 'beside') {
      say(6, 'user', BESIDE.note, 1);
      say(7, 'assistant', BESIDE.emoji, 1, { react: { to: `${c.id}-6` } });
      s.jobs = [{ id: 'job-flights', projectId: p.id, taskId: '', label: BESIDE.job, command: '', cwd: '', status: 'running', startedAt: NOW - 48_000, lastOutputAt: NOW, tail: '' }];
      continue;
    }
    if (state === 'working') {
      if (talk && at.step) say('t', 'talk', '', c.ago + 3, { talk: { ...talk, answer: c.asks[2], state: 'answered', doneAt: NOW - (c.ago + 3) * MIN + 6000 } });
      continue;
    }
    if (talk) say('t', 'talk', '', c.ago + 3, { talk: { ...talk, answer: c.asks[2], state: 'answered', doneAt: NOW - (c.ago + 3) * MIN + 6000 } });
    const made = () => c.app && say(3, 'artifact', c.app.title, c.ago + (c.app.first ? 2 : 1), { artifact: { app: true, icon: c.app.icon }, attachments: [{ id: `app-${c.id}`, name: `${c.app.page}.html`, size: 4000, mime: 'text/html' }] });
    if (c.app?.first) made();
    say(2, 'assistant', c.reply, c.ago + 1);
    if (!c.app?.first) made();
    if (state.startsWith('answer')) {
      const [mine, theirs] = c.answers[Number(state.slice(6))];
      say(4, 'user', mine, 1);
      say(5, 'assistant', theirs, 0);
    }
  }
  // The first time it uses a site it asks: a small job of Movie night's, waiting on you.
  if (at.ask) {
    const p = project('movie'), t = NOW - 2 * MIN;
    s.tasks.push({
      id: 'j-seats', projectId: p.id, title: 'Saturday tickets', brief: CREWS[0].ask, agent: p.agent, model: p.model, effort: p.effort, status: 'needs', busy: false, line: '', steps: [], branch: '', dir: '', folders: [], allowShell: false, worktrees: [], createdAt: t, updatedAt: t, seenAt: NOW,
      question: { id: 'q-seats', kind: 'question', text: `Use ${SITE} in My browser? Movie night would use your sign-in there, for: Saturday tickets`, options: [`Allow ${SITE}`, 'Just this task', 'No'] },
    });
    s.messages = s.messages.filter((m) => m.projectId !== p.id || m.id === 'movie-1');
    s.messages.push({ id: 'movie-ask', projectId: p.id, cardTaskId: 'j-seats', role: 'card', text: '', at: t });
  }
  const g = ids.group;
  s.groups = [{ id: g, name: GROUP.name, members: GROUP.members.map((m) => ids[m]), createdAt: NOW - 9 * DAY, lastActivity: NOW - GROUP.ago * MIN, lastLine: 'All in: $1,214. You’re $286 under.', seenAt: NOW }];
  s.threads = [{ id: 'plan', groupId: g, title: 'Plan the move', createdAt: NOW - (GROUP.ago + 8) * MIN, lastActivity: NOW - GROUP.ago * MIN, lastLine: '', seenAt: NOW, steps: 4, stepLimit: 10, summarized: !(at.crew === g && at.state === 'working') }];
  const post = (n, role, text, ago, more) => s.messages.push({ id: `move-${n}`, projectId: g, groupId: g, threadId: 'plan', role, text, at: NOW - ago * MIN, ...more });
  post(0, 'user', GROUP.ask, GROUP.ago + 8);
  GROUP.replies.forEach(([who, text], i) => post(i + 1, 'assistant', text, GROUP.ago + 6 - i * 2, { botId: ids[who] }));
  s.routines = ROUTINES.map(([who, name, schedule], i) => ({ id: `routine-${i}`, projectId: ids[who], name, prompt: name, schedule, enabled: true, notify: 'changes', missedPolicy: 'run', nextRunAt: NOW + (i + 1) * DAY, runs: [], createdAt: NOW - 9 * DAY, updatedAt: NOW - 9 * DAY }));
  for (const pr of PROJECTS) {
    const p = project(pr.id);
    [p.agent, p.model] = ['codex', 'gpt-6.2-sol'];
    p.lastActivity = NOW - 3 * MIN;
    p.lastLine = '';
    p.seenAt = NOW;
    const hub = pr === PROJECTS[0] ? at.hub ?? 4 : 9;
    if (hub < 9) {
      p.leadBusy = hub === 1;
      p.leadStep = p.leadBusy ? HUB.step : '';
      const say = (n, role, text, ago) => s.messages.push({ id: `hub-${n}`, projectId: p.id, role, text, at: NOW - ago * MIN, ...(role === 'user' ? { delivery: 'read' } : {}) });
      say(1, 'user', HUB.ask, 26);
      if (hub > 1) say(2, 'assistant', HUB.reply, 25);
      if (hub > 3) say(3, 'assistant', HUB.ready, 3);
      if (hub > 4) say(4, 'assistant', HUB.merged, 0);
    }
    for (const [id, title, was, ago] of pr.jobs) {
      const t = NOW - ago * MIN;
      if (hub < 2 && (id === 'j-scale' || id === 'j-photo')) continue;
      const status = id === 'j-offline' ? (hub < 3 ? 'needs' : 'working') : id === JOB.id ? (hub < 4 ? 'working' : hub === 5 ? 'done' : 'ready') : was;
      s.tasks.push({
        id, projectId: p.id, title, brief: id === JOB.id ? JOB.brief : title, agent: p.agent, model: p.model, effort: p.effort, status, busy: status === 'working', line: (status === 'working' && HUB.now[id]) || '', steps: [],
        branch: `feature/${title.toLowerCase().replaceAll(' ', '-')}`, dir: '', folders: p.folders.map((f) => f.path), allowShell: false,
        worktrees: status === 'ready' ? [{ folderPath: p.folders[0].path, folderName: pr.repo, path: '', branch: 'feature/' + id.slice(2), baseBranch: 'main', baseCommit: '', merged: false, changed: JOB.files.map((f) => f.path) }] : [],
        createdAt: t - DAY / 24, updatedAt: t, seenAt: NOW, ...(status === 'ready' ? { readyAt: t, hasChanges: true } : {}),
        ...(status === 'needs' ? { question: { id: `q-${id}`, kind: 'question', text: 'Keep ticked items for a day, or clear them right away?', options: ['Keep for a day', 'Clear them'] } } : {}),
        ...(id === JOB.id && status !== 'working' ? { checklist: JOB.checklist.map((text) => ({ text, done: true })), nextSteps: JOB.next, summary: JOB.reply } : {}),
      });
    }
  }
  const job = s.tasks.find((t) => t.id === JOB.id);
  s.prs = [];
  if (!job || job.status === 'working') return;
  s.messages.push(
    { id: 'job-1', projectId: job.projectId, taskId: job.id, role: 'user', text: JOB.brief, at: NOW - 22 * MIN, delivery: 'read' },
    { id: 'job-2', projectId: job.projectId, taskId: job.id, role: 'run', text: '', at: NOW - 21 * MIN, run: { live: false, startedAt: NOW - 21 * MIN, endedAt: NOW - 5 * MIN, phases: [{ title: 'Finding where amounts are drawn', state: 'done', steps: ['Read Ingredients.tsx', 'Read store.ts'] }, { title: 'Adding the stepper', state: 'done', steps: ['Edit Ingredients.tsx', 'Edit store.ts'] }, { title: 'Running the tests', state: 'done', steps: ['npm test'] }] } },
    { id: 'job-3', projectId: job.projectId, taskId: job.id, role: 'assistant', text: JOB.reply, at: NOW - 4 * MIN },
  );
  if (at.merged) {
    job.nextSteps = [];
    s.messages.push(
      { id: 'job-4', projectId: job.projectId, taskId: job.id, role: 'user', text: JOB.next[0].label, at: NOW - MIN, delivery: 'read' },
      { id: 'job-5', projectId: job.projectId, taskId: job.id, role: 'assistant', text: JOB.merged, at: NOW },
    );
  }
  s.prs = [{ id: 'pr-42', projectId: job.projectId, taskId: job.id, folderName: 'recipe-app', host: 'github', ...JOB.pr, title: job.title, state: at.merged || at.hub === 5 ? 'merged' : 'open', checks: 'pass', headSha: 'a1b2c3d', base: 'main', mergeable: 'clean', updatedAt: NOW - 3 * MIN }];
}
