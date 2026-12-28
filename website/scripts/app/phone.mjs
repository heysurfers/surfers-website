// Writes the made-up crew as a state the iPhone app can show, with its clock moved to today, 9:41.
//   node scripts/app/phone.mjs <Surfers repo>/app <file.json> [answer0]
// The last word is the state the Lisbon chat is in: the page shows it before (list, chat) and after (answered) a tap.
// Then, in the Surfers repo, copy SiteShotsTests.swift from here into ios/Tests (don't commit it there), run
// `xcodegen generate` in ios/, and run that one test with TEST_RUNNER_SURFERS_STATE=<file.json> and
// TEST_RUNNER_SURFERS_SHOTS=<folder>. While <folder>/<name>.ready exists, take the simulator's picture
// (xcrun simctl io <id> screenshot). The site keeps them as public/iphone/<list|chat|answered>-<light|dark>.webp, as
// large as the phone draws them, so they stay sharp on any screen.
import fs from 'node:fs';
import path from 'node:path';
import { NOW } from './demo.mjs';
import { stage } from './stage.mjs';

const [app, out, state = 'done'] = process.argv.slice(2);
if (!app || !out) {
  console.error('Usage: node scripts/app/phone.mjs <Surfers repo>/app <file.json>');
  process.exit(1);
}
const by = new Date().setHours(9, 41, 0, 0) - NOW;
const move = (v) =>
  typeof v === 'number' && v > 1.7e12 ? v + by
  : Array.isArray(v) ? v.map(move)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, move(x)]))
  : v;
const s = await stage(path.resolve(app));
try {
  await s.crew('trip', state);
  fs.writeFileSync(out, JSON.stringify(move(await s.state())));
  console.log(`Wrote ${out}`);
} finally {
  await s.close();
}
