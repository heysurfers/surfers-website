import type { CatId } from './cat-art';

/**
 * The crew the hero's app plays, one real use case each. Words follow the Mac app's own (Fixed and left, Next, Merge
 * it, App · Keeps its data). Reply text uses **bold** and lines starting "1. " for lists, as the app renders them.
 */
export type PanelKind = 'jobs' | 'task' | 'spend' | 'flights' | 'renewals';

export type Attach =
  | { kind: 'app'; title: string; icon: string; tint: string; panel: PanelKind }
  | { kind: 'task'; title: string };

export type Scene = {
  id: string;
  cat: CatId;
  name: string;
  /** Under the name in the crew row and on the big card. */
  job: string;
  /** The sidebar's last line once the scene has played. */
  preview: string;
  time: string;
  /** What the crew member is doing while it works, on the big card. */
  working: string;
  prompt: string;
  reply: string;
  attach: Attach;
  /** Answers the reply asks for, as tappable buttons, and what the crew member says to each. */
  ask?: { options: [string, string][] };
};

export const SCENES: Scene[] = [
  {
    id: 'jobs',
    cat: 'siamese',
    name: 'Job hunt',
    job: 'Finding design roles',
    preview: 'Five roles in your Job tracker',
    time: '22:55',
    working: 'Reading 6 job boards',
    prompt: 'Find senior product design roles in Sydney. Remote is fine, skip agencies.',
    reply:
      'Found 11 roles posted since Monday and skipped 4 agencies. The five best fits are in your Job tracker App:\n1. **Product designer**, Tidepool (remote), $140k to $160k\n2. **Senior product designer**, Canva (hybrid)\n3. **Design lead**, Longboard Labs (hybrid)\nTidepool closes on Friday. Want me to start the application?',
    attach: { kind: 'app', title: 'Job tracker', icon: '💼', tint: '#1F7A4D', panel: 'jobs' },
    ask: {
      options: [
        ['Yes, start Tidepool', 'On it. I filled in their form with your portfolio and CV. One question before I submit: is your notice period still 4 weeks?'],
        ['Not yet', 'No problem. I’ll keep the tracker current and tell you before Friday.'],
      ],
    },
  },
  {
    id: 'web',
    cat: 'british-shorthair',
    name: 'Web app',
    job: 'Fixing login on Safari',
    preview: 'Ready: login works on Safari',
    time: '21:04',
    working: 'Testing in Safari',
    prompt: 'The login button does nothing on Safari. Can you fix it?',
    reply: 'On it. I started a task in its own copy of the repo, so your branch stays as it is.',
    attach: { kind: 'task', title: 'Fix the login button on Safari' },
  },
  {
    id: 'money',
    cat: 'tuxedo',
    name: 'Money',
    job: 'Watching the bills',
    preview: 'You spent $412 on food this month',
    time: '20:04',
    working: 'Sorting 86 transactions',
    prompt: 'How much did I spend on food this month? Compare it with November.',
    reply:
      'You spent **$412** on food this month, $96 more than November. Most of the jump is weekday delivery. Your Spending App has it week by week.',
    attach: { kind: 'app', title: 'Spending', icon: '📊', tint: '#2F5BFF', panel: 'spend' },
    ask: {
      options: [
        ['Set a $350 limit', 'Done. I’ll nudge you when food passes $280, and again at $350.'],
        ['Fine for now', 'Got it. I’ll send the same summary at the end of next month.'],
      ],
    },
  },
  {
    id: 'lisbon',
    cat: 'orange-tabby',
    name: 'Lisbon trip',
    job: 'Comparing flights',
    preview: 'Flights from Changi, cheapest first',
    time: '19:04',
    working: 'Checking 4 airline sites',
    prompt: 'Find flights to Lisbon in March from Changi, under S$1,400 return.',
    reply:
      'Three flights from Changi under S$1,400, cheapest first. The Doha one has the shortest stop. I put them in a Lisbon flights App and I’ll tell you if a price drops.',
    attach: { kind: 'app', title: 'Lisbon flights', icon: '✈️', tint: '#C2501A', panel: 'flights' },
  },
  {
    id: 'home',
    cat: 'ragdoll',
    name: 'Home admin',
    job: 'Renewals on the 14th',
    preview: 'Car insurance renews on the 14th',
    time: '18:04',
    working: 'Comparing 5 quotes',
    prompt: 'When does my car insurance renew? See if there’s a better deal.',
    reply:
      'It renews on **the 14th** at $1,284 a year. Two quotes for the same cover come in cheaper: Harbourside at $1,092 and Bluewater at $1,140. Want me to switch you to Harbourside?',
    attach: { kind: 'app', title: 'Renewals', icon: '🏠', tint: '#8250DF', panel: 'renewals' },
    ask: {
      options: [
        ['Switch to Harbourside', 'Done. You’re covered by Harbourside from the 14th, and I cancelled the old policy for the same day. You save $192 a year.'],
        ['Keep my current one', 'Okay. I’ll ask your insurer to match $1,092 before the 14th.'],
      ],
    },
  },
];

/** The fixed and left list of the Web app task, ticked off as it works. */
export const TASK_STEPS = ['Find why Safari ignores the click', 'Fix the button', 'Add a test', 'Check it in Safari'];
export const TASK_DONE =
  'Fixed. In Safari an invisible header overlay sat on top of the button and swallowed the click. I moved it under the button and added a test. All 18 tests pass.';
