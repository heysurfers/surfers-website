'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { CatId } from '@/lib/cat-art';
import { TASK_STEPS } from '@/lib/scenes';
import { Art } from './art';
import { AiLogo } from './bits';
import { LiveCat } from './live-cat';
import { Icon } from './mac/icons';

/** Part of `text` typed by progress `p`, between `from` and `to` (both 0 to 1). */
const typed = (text: string, p: number, from = 0, to = 1) => text.slice(0, Math.round(text.length * Math.max(0, Math.min(1, (p - from) / (to - from)))));
const on = (p: number, at: number) => (p >= at ? ' in' : '');

function Win({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="fw mtok">
      <div className="fw-bar"><span className="m-lights"><i /><i /><i /></span><span>{title}</span></div>
      <div className="fw-in">{children}</div>
    </div>
  );
}

function Caret({ show }: { show: boolean }) {
  return show ? <i className="m-caret" /> : null;
}

/** New crew member, as the Mac app's dialog: a face, a name, what it should do, and (for code) the repo. */
function NewCrew({ p, cat, name, what, repo }: { p: number; cat: CatId; name: string; what: string; repo?: string }) {
  const n = typed(name, p, 0.08, 0.3), w = typed(what, p, 0.36, 0.72);
  return (
    <Win title="New crew member">
      <div className="fd">
        <div className="fd-face"><LiveCat id={cat} size={64} reach={2.4} /><span>Change face</span></div>
        <label>Name</label>
        <div className={p < 0.33 ? 'fd-in focus' : 'fd-in'}>{n || <span className="m-ph-t2">Surfers finance</span>}<Caret show={p > 0.05 && p < 0.33} /></div>
        <label>What should it do? <small>· optional</small></label>
        <div className={p >= 0.33 && p < 0.74 ? 'fd-in tall focus' : 'fd-in tall'}>{w}<Caret show={p >= 0.33 && p < 0.74} /></div>
        <label>Folders or git repos</label>
        <div className="fd-repos">{repo ? <span className={'fd-repo' + on(p, 0.78)}><Icon name="branch" />{repo}</span> : <span className="fd-none">None, it works in its own folder</span>}</div>
        <div className="fd-btns"><span className="fd-b">Cancel</span><span className={p > 0.9 ? 'fd-b go press' : 'fd-b go'}>Add to crew</span></div>
      </div>
    </Win>
  );
}

/** A crew member's chat: the prompt is typed and sent, the reply comes, and what it brought sits under it. */
function Chat({ p, cat, name, prompt, reply, after }: { p: number; cat: CatId; name: string; prompt: string; reply: string; after: ReactNode }) {
  const t = typed(prompt, p, 0.05, 0.5);
  const sent = p >= 0.55;
  const words = reply.split(' ');
  const shown = words.slice(0, Math.round(words.length * Math.max(0, Math.min(1, (p - 0.66) / 0.2)))).join(' ');
  return (
    <Win title={name}>
      <div className="fc2">
        <div className="m-head"><span className="m-pill"><LiveCat id={cat} size={20} reach={1.4} />{name}<Icon name="chev" /></span></div>
        <div className="fc2-feed">
          <div className="m-date">Today 09:12</div>
          {sent && <div className="m-bubble out m-pop">{prompt}</div>}
          {sent && p < 0.66 && <div className="m-work m-pop"><i className="m-spin" /><span>Working</span></div>}
          {p >= 0.66 && <div className="m-bubble in"><p>{shown}</p></div>}
          {p >= 0.88 && <div className="m-pop fc2-after">{after}</div>}
        </div>
        <div className={!sent && t ? 'm-box on' : 'm-box'}>
          <Icon name="plus" />
          <span className="m-input">{!sent && t ? <>{t}<i className="m-caret" /></> : <span className="m-ph-t2">Message {name}</span>}</span>
          <span className="m-model"><AiLogo id="claude" />Opus 5.5 · Medium</span>
          <span className="m-send"><Icon name="up" /></span>
        </div>
      </div>
    </Win>
  );
}

function Task({ p }: { p: number }) {
  const done = Math.min(TASK_STEPS.length, Math.floor(p * 5.2));
  const ready = done >= TASK_STEPS.length;
  return (
    <Win title="Fix the login button on Safari">
      <div className="fpad">
        <div className="fw-sub"><i className={ready ? 'm-dot ready' : 'm-dot run'} />{ready ? 'Ready' : 'Working'} · Claude · in its own copy of web-app</div>
        <div className="m-card">
          <div className="m-card-h"><b>Fixed and left</b><small>{done} of {TASK_STEPS.length}</small></div>
          {TASK_STEPS.map((s, i) => (
            <div key={s} className={i < done ? 'm-check on' : i === done ? 'm-check now' : 'm-check'}>
              <span>{i < done ? <Icon name="check" /> : i === done ? <i className="m-spin" /> : <i className="m-ring" />}</span>{s}
            </div>
          ))}
        </div>
        <div className="flog">
          {['$ npm test', '✓ 17 passed', '+ login.spec.ts › works on Safari', '✓ 18 passed'].map((l, i) => (
            <div key={l} className={'flog-l' + on(p, 0.15 + i * 0.2)}>{l}</div>
          ))}
        </div>
      </div>
    </Win>
  );
}

function PrCard({ children, stage }: { children?: ReactNode; stage: 'open' | 'run' | 'ready' | 'merged' }) {
  const word = { open: 'Checks running', run: 'Checks running', ready: 'Ready to merge', merged: 'Merged' }[stage];
  return (
    <div className="fpr">
      <div className="fpr-h">
        <span className={`fpr-ic ${stage}`}><Icon name="merge" /></span>
        <div><b>Fix the login button on Safari <span>#128</span></b><small><span className="fpr-br">fix/safari-login <em>→</em> main</span> · <span className="add">+24</span> <span className="del">−6</span> · 3 files</small></div>
      </div>
      <div className={`fpr-st ${stage}`}><i />{word}</div>
      {children}
    </div>
  );
}

function Pr({ p }: { p: number }) {
  const rows: [string, string, string][] = [
    ['file', 'src/components/Header.css', ''],
    ['del', '.overlay { z-index: 10; }', '-'],
    ['add', '.overlay { z-index: 0; pointer-events: none; }', '+'],
    ['file', 'tests/login.spec.ts', ''],
    ['add', "test('login works on Safari', async ({ page }) => {", '+'],
  ];
  return (
    <Win title="Pull request">
      <div className="fpad">
        <div className={'fw-note' + on(p, 0.02)}><Icon name="next" />Opened from the task, on GitHub</div>
        <div className={'fpr-wrap' + on(p, 0.12)}>
          <PrCard stage="open">
            <div className="fdiff">
              {rows.map(([k, t, s], i) => (
                <div key={t} className={`fdiff-l ${k}` + on(p, 0.3 + i * 0.1)}><span>{s}</span>{t}</div>
              ))}
            </div>
          </PrCard>
        </div>
      </div>
    </Win>
  );
}

const CHECKS = ['lint', 'typecheck', 'unit tests (18)', 'e2e · Safari'];

function Ci({ p }: { p: number }) {
  const done = CHECKS.filter((_, i) => p >= 0.25 + i * 0.17).length;
  const all = done === CHECKS.length;
  return (
    <Win title="Pull request">
      <div className="fpad">
        <PrCard stage={all ? 'ready' : 'run'}>
          <div className="fci">
            {CHECKS.map((c, i) => (
              <div key={c} className={i < done ? 'fci-r ok' : 'fci-r'}>
                <span>{i < done ? <Icon name="check" /> : <i className="m-spin" />}</span>{c}<small>{i < done ? `${12 + i * 9}s` : 'running'}</small>
              </div>
            ))}
          </div>
        </PrCard>
        <div className={'fw-note' + on(p, 0.95)}><Icon name="check" />All checks passed. The crew member tells you, on your Mac and your iPhone.</div>
      </div>
    </Win>
  );
}

function Merge({ p }: { p: number }) {
  const pressing = p >= 0.3 && p < 0.52;
  const merged = p >= 0.52;
  return (
    <Win title="Pull request">
      <div className="fpad">
        <PrCard stage={merged ? 'merged' : 'ready'}>
          {!merged ? (
            <div className="fmerge">
              <span className={pressing ? 'fmerge-b press' : 'fmerge-b'}>{pressing ? <i className="m-spin light" /> : <Icon name="merge" />}Squash and merge</span>
              <small>3 commits become one on main</small>
            </div>
          ) : (
            <div className="fmerged m-pop"><b>Merged into main</b><small>Squashed 3 commits · branch fix/safari-login deleted</small></div>
          )}
        </PrCard>
        {merged && <div className="fw-note in m-pop"><i className="m-dot merged" />Task resolved. Web app is ready for the next one.</div>}
      </div>
    </Win>
  );
}

function Enjoy({ p }: { p: number }) {
  const rows: [string, string, string][] = [
    ['Qatar Airways', '1 stop · Doha, 1h 55m', p >= 0.6 ? 'S$1,214' : 'S$1,286'],
    ['Emirates', '1 stop · Dubai, 2h 40m', 'S$1,318'],
    ['Turkish Airlines', '1 stop · Istanbul, 3h 10m', 'S$1,362'],
  ];
  return (
    <Win title="Lisbon flights">
      <div className="fpad">
        <div className="fw-app"><span className="m-tile" style={{ background: '#C2501A' }}>✈️</span><div><b>Lisbon flights</b><small>App · Keeps its data</small></div></div>
        <span className="m-watch"><i />Watching prices</span>
        {rows.map(([a, s, price], i) => (
          <div key={a} className={'m-flight' + (i === 0 && p >= 0.6 ? ' on drop' : '') + on(p, i * 0.08)} style={{ animationDelay: `${i * 90}ms` }}>
            <div className="m-fl-a"><b>{a}</b><small>12–26 March · return</small><small>{s}</small></div>
            <div className="m-fl-p"><b key={price}>{price}</b>{i === 0 && p >= 0.6 && <em>Dropped S$72</em>}</div>
          </div>
        ))}
        <div className={'ftoast' + on(p, 0.55)}>
          <LiveCat id="orange-tabby" size={30} reach={1.4} />
          <div><b>Lisbon trip <small>now</small></b><span>Price drop: Qatar Airways is now S$1,214. Want me to book it?</span></div>
        </div>
      </div>
    </Win>
  );
}

type Step = { title: string; text: string; ms: number; draw: (p: number) => ReactNode };

const DEV: Step[] = [
  { title: 'Make a crew member for the repo', text: 'Give it a face, a name and your git repo. It knows the codebase from then on.', ms: 6000,
    draw: (p) => <NewCrew p={p} cat="british-shorthair" name="Web app" what="Look after the web app: fix bugs and keep the tests green." repo="~/code/web-app" /> },
  { title: 'Tell it what’s wrong', text: 'Write it the way you’d tell a teammate. No prompt tricks.', ms: 5200,
    draw: (p) => <Chat p={p} cat="british-shorthair" name="Web app" prompt="The login button does nothing on Safari. Can you fix it?" reply="On it. I started a task in its own copy of the repo." after={<span className="m-chip"><i className="m-dot run" />Working · Fix the login button on Safari</span>} /> },
  { title: 'It works in its own copy', text: 'Finds the cause, fixes it, adds a test and runs them all, without touching your branch.', ms: 5400, draw: (p) => <Task p={p} /> },
  { title: 'You get a pull request', text: 'A clean branch and a PR on GitHub, with the change explained.', ms: 4800, draw: (p) => <Pr p={p} /> },
  { title: 'CI checks it', text: 'It watches the checks and fixes what fails, so you only see it green.', ms: 5200, draw: (p) => <Ci p={p} /> },
  { title: 'Squash and merge', text: 'One tap, from your Mac or the lock screen. The task closes itself.', ms: 4800, draw: (p) => <Merge p={p} /> },
];

const LIFE: Step[] = [
  { title: 'Make a crew member', text: 'A face, a name and what it should look after. No setup beyond that.', ms: 6000,
    draw: (p) => <NewCrew p={p} cat="orange-tabby" name="Lisbon trip" what="Plan our March trip to Lisbon: flights, a flat near Alfama and a day by day plan." /> },
  { title: 'Say what you want', text: 'One line is enough. It asks only when it really needs you.', ms: 5200,
    draw: (p) => <Chat p={p} cat="orange-tabby" name="Lisbon trip" prompt="Find flights to Lisbon in March from Changi, under S$1,400 return." reply="Three flights under S$1,400, cheapest first. They’re in a Lisbon flights App, and I’ll watch the prices." after={<span className="m-art on"><span className="m-tile" style={{ background: '#C2501A' }}>✈️</span><span className="m-art-t"><em><Icon name="apps" />App</em><b>Lisbon flights</b><small>Keeps its data · just now</small></span></span>} /> },
  { title: 'Enjoy', text: 'An App that stays up to date, and a nudge when something changes. On your Mac and your iPhone.', ms: 6400, draw: (p) => <Enjoy p={p} /> },
];

/**
 * Two ways in: for developers (a crew member on a repo, a prompt, a pull request, CI, squash and merge) and for
 * everyone (a crew member, a prompt, an App to enjoy). Each plays its steps in turn while on screen; a step can be
 * picked, and the drawing shows that moment of the app.
 */
export function Flows() {
  const [kind, setKind] = useState<'dev' | 'life'>('dev');
  const [step, setStep] = useState(0);
  const [p, setP] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const steps = kind === 'dev' ? DEV : LIFE;
  const seen = useRef(false);
  const t0 = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const r = requestAnimationFrame(() => setP(1));
      return () => cancelAnimationFrame(r);
    }
    let raf = 0, last = performance.now();
    t0.current = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (seen.current && !document.hidden) t0.current += dt;
      const q = t0.current / steps[step].ms;
      if (q >= 1.18) {
        setStep((s) => (s + 1) % steps.length);
        return;
      }
      setP(Math.min(1, q));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, steps]);

  const choose = (k: 'dev' | 'life') => { setKind(k); setStep(0); setP(0); };

  return (
    <div className="flows" ref={box}>
      <div className="seg" role="tablist" aria-label="Who it’s for">
        <button type="button" role="tab" aria-selected={kind === 'dev'} onClick={() => choose('dev')}>For developers</button>
        <button type="button" role="tab" aria-selected={kind === 'life'} onClick={() => choose('life')}>For everyone</button>
        <i className={kind === 'dev' ? 'seg-k' : 'seg-k r'} />
      </div>
      <div className={`flow ${kind}`}>
        <ol className="fsteps">
          {steps.map((s, i) => (
            <li key={s.title}>
              <button type="button" className={i === step ? 'fstep on' : i < step ? 'fstep past' : 'fstep'} onClick={() => { setStep(i); setP(0); }}>
                <span className="fn">{i < step ? <Icon name="check" /> : i + 1}</span>
                <span className="ft"><b>{s.title}</b><small>{s.text}</small></span>
                <span className="fbar"><i style={{ transform: `scaleX(${i === step ? p : i < step ? 1 : 0})` }} /></span>
              </button>
            </li>
          ))}
        </ol>
        <Art motif="swell" seed={kind === 'dev' ? 4 : 12} className="fstage">
          <div className="fstage-in" key={`${kind}${step}`}>{steps[step].draw(p)}</div>
        </Art>
      </div>
    </div>
  );
}
