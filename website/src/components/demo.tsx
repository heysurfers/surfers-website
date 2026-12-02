'use client';

import { useEffect, useRef, useState } from 'react';
import type { CatId } from '@/lib/cat-art';
import { Cat } from './cat';

/**
 * The hero's live demo: the Surfers Mac app, drawn from the real one, playing one day of four conversations that
 * alternate work and personal. Each is a few turns deep: a message is typed and sent, the crew member thinks, task
 * cards change status, an App or a page opens beside the chat, and a pointer answers questions and pins notes.
 *
 * React draws the frame (crew rows, time chips, header). What happens inside a conversation is plain DOM written by the
 * player below, step by step, because it is a scripted film rather than state. The hero's sky and headline follow the
 * conversation through data-t and data-kind on the <header class="hero">.
 */

type Kind = 'work' | 'personal';
type Sky = 'dawn' | 'noon' | 'sunset' | 'night';
type RowState = '' | 'busy' | 'needs';

/** What a conversation's script can do. Every step that takes time is awaited and stops if another one starts. */
interface Steps {
  wait(ms: number): Promise<void>;
  /** Types the message into the box, sends it and shows it as your bubble. */
  ask(text: string): Promise<void>;
  think(ms: number): Promise<void>;
  say(text: string): Promise<void>;
  /** Adds a block to the chat and returns it. */
  add(html: string): HTMLElement;
  /** The dot on the crew member's row: working, needs you, or none. */
  row(state: RowState): void;
  /** Changes a task card's status pill and its one sentence. */
  status(card: HTMLElement, cls: '' | 'needs' | 'ready', word: string, line: string): void;
  /** Opens the pane beside the chat with an App or a page. */
  pane(html: string): Promise<HTMLElement>;
  /** Moves the pointer to something and presses it. */
  click(el: Element): Promise<void>;
}

interface Scene {
  kind: Kind;
  sky: Sky;
  time: string;
  cat: CatId;
  name: string;
  tab: string;
  /** The row's line before and after the conversation. */
  was: string;
  side: string;
  /** One sentence for screen readers. */
  spoken: string;
  run(s: Steps): Promise<void>;
}

const card = (title: string, line: string) =>
  `<div class="card"><div class="card-top"><b>${title}</b><span class="chip"><i></i>Working</span></div><p>${line}</p></div>`;
const one = <T extends Element>(root: Element, sel: string) => root.querySelector<T>(sel)!;

const WEEKS: [string, number][] = [['W1', 62], ['W2', 78], ['W3', 84], ['This week', 52]];
const PLANS: [string, string, string][] = [['Free', '$0', ''], ['Pro', '$12', 'pro'], ['Team', '$29', '']];

const SCENES: Scene[] = [
  {
    kind: 'work', sky: 'dawn', time: '9:02', cat: 'orange-tabby', name: 'Surf report', tab: 'Ship two fixes',
    was: 'Search is live', side: 'Pull request #42 is open',
    spoken: 'At 9:02, for work: you ask Surf report for two fixes. It starts two tasks, one asks you a question, and both end Ready with a pull request open.',
    async run(s) {
      await s.ask('Login fails on Safari. Fix it, and add search by spot name.');
      await s.think(1000);
      await s.say('Two separate jobs, so I split them.');
      const a = s.add(card('Fix login on Safari', 'Reproducing it in Safari.'));
      await s.wait(450);
      const b = s.add(card('Search by spot name', 'Reading the spot list.'));
      await s.wait(1500);
      s.status(b, 'needs', 'Needs you', 'Search as you type, or when you press Enter?');
      s.row('needs');
      b.insertAdjacentHTML('beforeend', '<div class="opts"><span class="wbtn">As you type</span><span class="wbtn">On Enter</span></div>');
      await s.wait(900);
      await s.click(one(b, '.wbtn'));
      b.querySelectorAll('.wbtn')[1].classList.add('dim');
      await s.wait(350);
      one(b, '.opts').remove();
      s.status(b, '', 'Working', 'Building search as you type.');
      s.row('busy');
      await s.wait(1500);
      s.status(a, 'ready', 'Ready', 'Fixed. All 18 tests pass.');
      await s.wait(1100);
      s.status(b, 'ready', 'Ready', 'Search is in, with 6 new tests.');
      await s.wait(700);
      await s.say('Both are ready. I opened pull request #42 with the two changes.');
    },
  },
  {
    kind: 'personal', sky: 'noon', time: '12:40', cat: 'tuxedo', name: 'Spending', tab: 'Log lunch',
    was: 'Rent paid on the 1st', side: '$188 left for food',
    spoken: 'At 12:40, for you: you tell Spending about lunch and groceries. Its App opens beside the chat with both added, then gains a chart by week when you ask.',
    async run(s) {
      await s.ask('Lunch was 14.50 and groceries 62.');
      await s.think(900);
      const p = await s.pane(
        `<div class="pane-hd"><i class="app-ic">S</i><b>Spending</b><span class="kind">App</span></div>` +
        `<div class="pane-bd"><div class="sp-top"><b data-n>$335.50</b><span>of $600 for food</span></div>` +
        `<div class="meter"><i data-m></i></div>` +
        `<div class="wk"><div><div class="bars">${WEEKS.map(([l, v]) => `<div><i data-h="${v}"></i>${l}</div>`).join('')}</div></div></div>` +
        `<div class="list"><div class="rowx"><span>Dinner out</span><span>$38.00</span></div><div class="rowx"><span>Coffee</span><span>$4.80</span></div></div></div>`,
      );
      const list = one(p, '.list');
      list.insertAdjacentHTML('afterbegin', '<div class="rowx new"><span>Lunch</span><span>$14.50</span></div>');
      await s.wait(450);
      list.insertAdjacentHTML('afterbegin', '<div class="rowx new"><span>Groceries</span><span>$62.00</span></div>');
      one(p, '[data-n]').textContent = '$412.00';
      one<HTMLElement>(p, '[data-m]').style.width = '69%';
      await s.wait(500);
      await s.say('Added both. You have $188 left for food this month.');
      await s.wait(900);
      await s.ask('Show me the month by week too.');
      await s.think(1000);
      one(p, '.wk').classList.add('show');
      await s.wait(350);
      p.querySelectorAll<HTMLElement>('.bars i').forEach((bar) => { bar.style.height = `${bar.dataset.h}%`; });
      await s.wait(900);
      await s.say('Done. Same App, and your data is kept.');
    },
  },
  {
    kind: 'work', sky: 'sunset', time: '4:15', cat: 'calico', name: 'Brand refresh', tab: 'Mock a page',
    was: 'Logo v3 picked', side: 'Pricing page v2 is ready',
    spoken: 'At 4:15, for work: you ask Brand refresh for a pricing page. The mock opens beside the chat, you pin two notes on it, and version 2 comes back with both changes.',
    async run(s) {
      await s.ask('Mock a new pricing page with three plans.');
      await s.think(1100);
      const p = await s.pane(
        `<div class="pane-hd"><b>Pricing page</b><span class="kind">Page</span><span class="ver">v1</span></div>` +
        `<div class="pane-bd"><div class="pg"><div class="pg-h">Simple pricing for every kind of crew</div>` +
        `<div class="plans">${PLANS.map(([n, price, cls]) => `<div class="plan ${cls}"><small>${n}</small><b>${price}</b><u></u><u></u><s></s></div>`).join('')}</div>` +
        `<span class="pin p1">1<span>Make Pro stand out</span></span><span class="pin p2 left">2<span>Shorter headline</span></span></div>` +
        `<div class="pane-ft"><span data-ft>Click the page to pin a note</span><span class="wbtn">Send notes</span></div></div>`,
      );
      await s.say('Here is version 1. Click anywhere on it to pin a note.');
      await s.wait(500);
      const [p1, p2, ft, send] = [one(p, '.p1'), one(p, '.p2'), one(p, '[data-ft]'), one(p, '.pane-ft .wbtn')];
      await s.click(p1);
      p1.classList.add('show');
      ft.textContent = '1 note';
      send.classList.add('live');
      await s.wait(1100);
      await s.click(p2);
      p2.classList.add('show');
      ft.textContent = '2 notes';
      await s.wait(1200);
      await s.click(send);
      send.classList.remove('live');
      s.add('<div class="bubble"><div class="n"><b>1</b>Make Pro stand out</div><div class="n"><b>2</b>Shorter headline</div></div>');
      await s.wait(500);
      await s.think(1300);
      p1.classList.remove('show');
      p2.classList.remove('show');
      ft.textContent = 'Click the page to pin a note';
      const headline = one<HTMLElement>(p, '.pg-h');
      headline.style.opacity = '0';
      await s.wait(300);
      headline.textContent = 'Pick your plan';
      headline.style.opacity = '1';
      one(p, '.pg').classList.add('v2');
      const ver = one(p, '.ver');
      ver.textContent = 'v2';
      ver.classList.add('flip');
      await s.wait(700);
      await s.say('Version 2 is up with both changes.');
    },
  },
  {
    kind: 'personal', sky: 'night', time: '9:30', cat: 'maine-coon', name: 'Home care', tab: 'Run the house',
    was: 'Bins go out Thursday', side: 'Service booked for Saturday',
    spoken: 'At 9:30, for you: you tell Home care about your aircon and it saves that to memory. Three months later it comes back, asks which slot suits you, and books the service.',
    async run(s) {
      await s.ask('Our aircon is a Daikin. Service it every 3 months.');
      await s.think(900);
      s.add('<div class="saved"><b>Saved to memory</b><span>Aircon is a Daikin, serviced every 3 months.</span></div>');
      await s.wait(600);
      await s.say("Got it. I'll come back to you when it's due.");
      await s.wait(1300);
      s.add('<span class="day">3 months later</span>');
      await s.wait(900);
      s.row('needs');
      const c = s.add(
        `<div class="card"><div class="card-top"><b>Daikin service is due</b><span class="chip needs">Needs you</span></div>` +
        `<p>The shop has two slots this weekend. Which one?</p><div class="opts"><span class="wbtn">Sat 10 am</span><span class="wbtn">Sun 2 pm</span></div></div>`,
      );
      await s.wait(1300);
      await s.click(one(c, '.wbtn'));
      c.querySelectorAll('.wbtn')[1].classList.add('dim');
      await s.wait(350);
      one(c, '.opts').remove();
      s.status(c, '', 'Working', 'Booking Saturday, 10 am, in its browser.');
      s.row('busy');
      await s.wait(1700);
      s.status(c, 'ready', 'Done', 'Booked for Saturday, 10 am.');
      await s.wait(600);
      await s.say('Booked. Next one is due in June.');
    },
  },
];

const placeholder = (name: string) => `<span class="ph">Message ${name}</span>`;
const FIRST = SCENES[0];
/** How the first conversation ends, drawn on the server so the app is not empty without JavaScript. */
const FIRST_CHAT =
  `<div class="bubble">Login fails on Safari. Fix it, and add search by spot name.</div><div class="reply">Two separate jobs, so I split them.</div>` +
  [['Fix login on Safari', 'Fixed. All 18 tests pass.'], ['Search by spot name', 'Search is in, with 6 new tests.']]
    .map(([t, l]) => `<div class="card"><div class="card-top"><b>${t}</b><span class="chip ready">Ready</span></div><p>${l}</p></div>`)
    .join('') +
  `<div class="reply">Both are ready. I opened pull request #42 with the two changes.</div>`;

class Stopped extends Error {}

export function Demo() {
  const [active, setActive] = useState(0);
  const app = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const tx = useRef<HTMLSpanElement>(null);
  const sendb = useRef<HTMLSpanElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const playRef = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const el = { app: app.current!, rows: rows.current!, chat: chat.current!, tx: tx.current!, sendb: sendb.current!, pane: pane.current!, cursor: cursor.current! };
    const hero = el.app.closest<HTMLElement>('.hero');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let run = 0;
    let visible = true;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    io.observe(el.app);
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const rowOf = (i: number) => el.rows.children[i] as HTMLElement;

    function select(i: number) {
      const sc = SCENES[i];
      setActive(i);
      if (hero) { hero.dataset.t = sc.sky; hero.dataset.kind = sc.kind; }
      for (const r of el.rows.children) (r as HTMLElement).dataset.st = '';
      el.chat.removeAttribute('data-first');
      el.chat.innerHTML = '';
      el.pane.innerHTML = '';
      el.app.classList.remove('split');
      el.cursor.classList.remove('show');
      el.tx.innerHTML = placeholder(sc.name);
      el.sendb.className = 'sendb';
    }

    /** Plays conversation i. `fast` skips every wait and stops at its end (reduced motion). */
    async function play(i: number, fast: boolean) {
      const my = ++run;
      const sc = SCENES[i];
      const row = rowOf(i);
      const step = async (ms: number) => {
        if (!fast) await sleep(ms);
        if (my !== run) throw new Stopped();
      };
      const s: Steps = {
        wait: step,
        add(html) {
          el.chat.insertAdjacentHTML('beforeend', html);
          return el.chat.lastElementChild as HTMLElement;
        },
        async ask(text) {
          el.tx.innerHTML = '<span data-t></span><span class="caret"></span>';
          const typed = one(el.tx, '[data-t]');
          if (fast) typed.textContent = text;
          else {
            for (const ch of text) {
              typed.textContent += ch;
              el.sendb.className = 'sendb live';
              await step(ch === ' ' ? 40 : 18 + Math.random() * 26);
            }
          }
          await step(340);
          el.sendb.className = 'sendb live hit';
          await step(130);
          el.tx.innerHTML = placeholder(sc.name);
          el.sendb.className = 'sendb';
          s.add(`<div class="bubble">${text}</div>`);
          await step(480);
        },
        async think(ms) {
          row.dataset.st = 'busy';
          const dots = s.add('<div class="dots"><i></i><i></i><i></i></div>');
          try { await step(ms); } finally { dots.remove(); }
        },
        async say(text) {
          s.add(`<div class="reply">${text}</div>`);
          await step(750);
        },
        row(state) { row.dataset.st = state; },
        status(c, cls, word, line) {
          const chip = one(c, '.chip');
          chip.className = `chip flip ${cls}`;
          chip.innerHTML = `<i></i>${word}`;
          const p = one<HTMLElement>(c, 'p');
          p.textContent = line;
          p.className = '';
          void p.offsetWidth;
          p.className = 'sw';
        },
        async pane(html) {
          el.pane.innerHTML = html;
          el.app.classList.add('split');
          await step(750);
          return el.pane;
        },
        async click(target) {
          const a = el.app.getBoundingClientRect();
          const r = target.getBoundingClientRect();
          const x = r.left - a.left + r.width / 2 - 3;
          const y = r.top - a.top + r.height / 2 - 2;
          const c = el.cursor;
          if (!c.classList.contains('show')) {
            c.style.transition = 'none';
            c.style.transform = `translate(${x + 90}px,${y + 70}px)`;
            void c.offsetWidth;
            c.style.transition = '';
            c.classList.add('show');
          }
          c.style.transform = `translate(${x}px,${y}px)`;
          await step(900);
          c.classList.add('press');
          (target as HTMLElement).style.transform = 'scale(.94)';
          await step(150);
          c.classList.remove('press');
          (target as HTMLElement).style.transform = '';
        },
      };
      try {
        select(i);
        await step(700);
        await sc.run(s);
        row.dataset.st = '';
        const line = one<HTMLElement>(row, 'small');
        line.textContent = sc.side;
        line.className = '';
        void line.offsetWidth;
        line.className = 'new';
        el.cursor.classList.remove('show');
        if (fast) return;
        await step(3200);
        while (!visible || document.hidden) await step(400);
        void play((i + 1) % SCENES.length, false);
      } catch (e) {
        if (!(e instanceof Stopped)) throw e;
      }
    }

    let first: ReturnType<typeof setTimeout> | undefined;
    playRef.current = (i) => { clearTimeout(first); void play(i, still); };
    // With reduced motion the first conversation stays as the server drew it, finished; a tap still shows the others.
    if (!still) first = setTimeout(() => void play(0, false), 1500);
    return () => {
      run++;
      clearTimeout(first);
      io.disconnect();
    };
  }, []);

  const now = SCENES[active];
  return (
    <>
      <div className="tabs">
        {SCENES.map((sc, i) => (
          <button key={sc.name} type="button" className={`tab ${sc.kind}${i === active ? ' on' : ''}`} aria-pressed={i === active} onClick={() => playRef.current(i)}>
            <i />
            <time>{sc.time}</time>
            {sc.tab}
          </button>
        ))}
      </div>
      <div className="app" id="demo" ref={app}>
        <p className="sr">{now.spoken}</p>
        <div className="side">
          <div className="lights" aria-hidden="true"><i /><i /><i /></div>
          <div className="rows" ref={rows}>
            {SCENES.map((sc, i) => (
              <button key={sc.name} type="button" className={i === active ? 'prow on' : 'prow'} aria-label={`Play ${sc.name}`} onClick={() => playRef.current(i)}>
                <Cat id={sc.cat} size={30} />
                <span><b>{sc.name}</b><small suppressHydrationWarning>{sc.was}</small></span>
                <i className="d" />
              </button>
            ))}
          </div>
        </div>
        <div className="sheets" aria-hidden="true">
          <div className="main">
            <div className="head">
              <span key={active} className="head-pill swap">
                <Cat id={now.cat} size={26} />
                {now.name}
                <svg className="chev"><use href="#i-chev" /></svg>
              </span>
            </div>
            <div className="chat" data-first ref={chat} dangerouslySetInnerHTML={{ __html: FIRST_CHAT }} />
            <div className="composer">
              <span className="tx" ref={tx} dangerouslySetInnerHTML={{ __html: placeholder(FIRST.name) }} />
              <span className="sendb" ref={sendb}><svg><use href="#i-up" /></svg></span>
            </div>
          </div>
          <div className="pane" ref={pane} />
        </div>
        <div className="cursor" ref={cursor} aria-hidden="true"><svg><use href="#i-cur" /></svg></div>
      </div>
    </>
  );
}
