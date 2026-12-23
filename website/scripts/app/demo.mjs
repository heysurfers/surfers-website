// The made-up crew, chats and code the website's app window shows. Nothing here is real: no names, no accounts, no paths.
// capture.mjs puts it on top of a fresh Surfers running on its fake engine, so the app itself draws every pixel.

/** The clock on the window: a Tuesday morning. */
export const NOW = new Date(2027, 1, 16, 9, 41).getTime();
const MIN = 60_000;
const DAY = 86_400_000;

/** The crew you chat with. `states` is what the chat holds in each state the page can show. */
export const CREWS = [
  {
    id: 'trip', name: 'Lisbon trip', avatar: 'orange-tabby', line: 'Three flights under $900', ago: 2,
    ask: 'Find flights to Lisbon in March, under $900 return. One stop is fine.',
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
    id: 'shop', name: 'Shopping list', avatar: 'maine-coon', line: 'The desk lamp dropped to $39', ago: 14,
    ask: 'Watch these for me: the oak desk lamp, the trail shoes in 42 and the coffee grinder. Tell me when one drops.',
    reply: 'I made you a **Price watch** App and I check it every morning. Good timing: the lamp just went from $59 to **$39**, its lowest since October.',
    app: { title: 'Price watch', icon: '🏷️', page: 'price-watch' },
  },
  {
    id: 'movie', name: 'Movie night', avatar: 'siamese', line: 'Row G is free on Saturday', ago: 48,
    ask: 'Two seats together for Saturday’s IMAX, somewhere in the middle.',
    reply: `Two sessions still have good seats side by side:

1. **7:30 pm**, row G, seats 12 and 13
2. **9:45 pm**, row F, seats 10 and 11

> [!CHOOSE] Which one?
> - 7:30 pm, row G
> - 9:45 pm, row F`,
    answers: [
      ['7:30 pm, row G', 'Row G is in your basket. I stopped at the payment page, so the last click is yours.'],
      ['9:45 pm, row F', 'Row F is in your basket. I stopped at the payment page, so the last click is yours.'],
    ],
  },
  {
    id: 'money', name: 'Money', avatar: 'british-shorthair', line: 'Food is $96 up on last month', ago: 130,
    ask: 'How much did I spend on food this month?',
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
    id: 'home', name: 'Home admin', avatar: 'abyssinian', line: 'Car insurance renews on 14 March', ago: 1500,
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
  for (const c of CREWS) {
    const p = project(c.id);
    const state = at.crew === c.id ? at.state : 'done';
    p.lastActivity = NOW - c.ago * MIN;
    p.lastLine = c.line;
    p.seenAt = NOW;
    p.leadBusy = state === 'working';
    p.leadStep = '';
    const say = (n, role, text, ago, more = {}) => s.messages.push({ id: `${c.id}-${n}`, projectId: p.id, role, text, at: NOW - ago * MIN, ...(role === 'user' ? { delivery: 'read' } : {}), ...more });
    say(1, 'user', c.ask, c.ago + 4);
    if (state === 'working') continue;
    say(2, 'assistant', c.reply, c.ago + 1);
    if (c.app) say(3, 'artifact', c.app.title, c.ago + 1, { artifact: { app: true, icon: c.app.icon }, attachments: [{ id: `app-${c.id}`, name: `${c.app.page}.html`, size: 4000, mime: 'text/html' }] });
    if (state.startsWith('answer')) {
      const [mine, theirs] = c.answers[Number(state.slice(6))];
      say(4, 'user', mine, 1);
      say(5, 'assistant', theirs, 0);
    }
  }
  for (const pr of PROJECTS) {
    const p = project(pr.id);
    p.lastActivity = NOW - 3 * MIN;
    p.lastLine = '';
    p.seenAt = NOW;
    for (const [id, title, status, ago] of pr.jobs) {
      const t = NOW - ago * MIN;
      s.tasks.push({
        id, projectId: p.id, title, brief: id === JOB.id ? JOB.brief : title, model: p.model, effort: p.effort, status, busy: status === 'working', line: '', steps: [],
        branch: `feature/${title.toLowerCase().replaceAll(' ', '-')}`, dir: '', folders: p.folders.map((f) => f.path), allowShell: false,
        worktrees: status === 'ready' ? [{ folderPath: p.folders[0].path, folderName: pr.repo, path: '', branch: 'feature/' + id.slice(2), baseBranch: 'main', baseCommit: '', merged: false, changed: JOB.files.map((f) => f.path) }] : [],
        createdAt: t - DAY / 24, updatedAt: t, seenAt: NOW, ...(status === 'ready' ? { readyAt: t, hasChanges: true } : {}),
        ...(status === 'needs' ? { question: { id: `q-${id}`, kind: 'question', text: 'Keep ticked items for a day, or clear them right away?', options: ['Keep for a day', 'Clear them'] } } : {}),
        ...(id === JOB.id ? { checklist: JOB.checklist.map((text) => ({ text, done: true })), nextSteps: JOB.next, summary: JOB.reply } : {}),
      });
    }
  }
  const job = s.tasks.find((t) => t.id === JOB.id);
  s.messages.push(
    { id: 'job-1', projectId: job.projectId, taskId: job.id, role: 'user', text: JOB.brief, at: NOW - 22 * MIN, delivery: 'read' },
    { id: 'job-2', projectId: job.projectId, taskId: job.id, role: 'run', text: '', at: NOW - 21 * MIN, run: { live: false, startedAt: NOW - 21 * MIN, endedAt: NOW - 5 * MIN, phases: [{ title: 'Finding where amounts are drawn', state: 'done', steps: ['Read Ingredients.tsx', 'Read store.ts'] }, { title: 'Adding the stepper', state: 'done', steps: ['Edit Ingredients.tsx', 'Edit store.ts'] }, { title: 'Running the tests', state: 'done', steps: ['npm test'] }] } },
    { id: 'job-3', projectId: job.projectId, taskId: job.id, role: 'assistant', text: JOB.reply, at: NOW - 4 * MIN },
  );
  s.prs = [{ id: 'pr-42', projectId: job.projectId, taskId: job.id, folderName: 'recipe-app', host: 'github', ...JOB.pr, title: job.title, state: 'open', checks: 'pass', headSha: 'a1b2c3d', base: 'main', mergeable: 'clean', updatedAt: NOW - 3 * MIN }];
}
