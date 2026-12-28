/** What a frame of a story holds: the app's sidebar when it differs from the story's own, the rest of its window, and what
 *  is written into its message box (`typed`). */
interface Frame { side?: string; rest: string; typed?: string }
export interface Scene { side: string; frames: Record<string, Frame> }
export type Scenes = Record<string, Scene>;

/** What the window is doing. scripts/app/window.css moves the app's parts by it. */
type Play = 'typing' | 'live' | 'job' | 'group' | 'still';
type Pane = 'chat' | 'pane';
type Screen = '' | 'list' | 'chat' | 'tap' | 'answered';

/** Thrown when a story is cut short by another one, or by the visitor. */
class Cut extends Error {}
export const wasCut = (e: unknown) => e instanceof Cut;

export const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Turns <template shadowrootmode> into shadow roots, which innerHTML (and older browsers) leave as they are. */
export function open(root: ParentNode) {
  root.querySelectorAll<HTMLTemplateElement>('template[shadowrootmode]').forEach((t) => {
    const host = t.parentElement;
    if (host && !host.shadowRoot) {
      const inside = host.attachShadow({ mode: 'open' });
      inside.append(t.content);
      open(inside);
    }
    t.remove();
  });
}

/** Chats open at their end, as in the app. */
export const toEnd = (root: ParentNode) => root.querySelectorAll('.chatbody > .scroll').forEach((el) => { el.scrollTop = el.scrollHeight; });

/** What comes in by itself: the parts of a chat, the tasks in the Work column, and whatever opens beside the chat. */
const PARTS = '.chatcol > *, .wrow, .panel, .aw, .g-panel:not(.task-panel)';
const COLUMNS = '.panel, .aw, .g-panel';
/** The same part in two frames has the same name. */
const nameOf = (el: HTMLElement) => el.dataset.task ?? (el.matches(COLUMNS + ', .activity') ? el.classList[0] : el.classList[0] + el.textContent);

/**
 * Plays the stories in one of the page's windows. It only ever shows the app's own screens and puts them in order.
 * Nothing in the window is scaled: the app is as large here as it is on a Mac, so its text stays sharp.
 */
export class Film {
  /** Goes up whenever something else takes over; a story that sees it change stops. */
  private run = 0;
  /** The story on show, and what it has shown so far: only what is new comes in moving. */
  private id = '';
  private seen = new Set<string>();

  constructor(
    private win: HTMLElement,
    private all: () => Promise<Scenes>,
    /** Whether to hold everything: out of sight, or paused. */
    private held: () => boolean,
    /** Shows a screen on the iPhone beside the window. */
    private phone: (on: Screen) => void = () => {},
  ) {}

  private get hand() { return this.win.querySelector<HTMLElement>('.hand')!; }
  get app() { return this.win.querySelector('.win-app')?.shadowRoot?.querySelector<HTMLElement>('.app') ?? null; }
  private get narrow() { return this.win.clientWidth < 700; }

  /** Ends whatever is playing. */
  stop() { return ++this.run; }

  private async wait(ms: number) {
    const mine = this.run;
    await pause(ms);
    while (this.run === mine && this.held()) await pause(200);
    if (this.run !== mine) throw new Cut();
  }

  /** Puts one frame of a story in the window. */
  async put(id: string, name: string, play: Play = 'live', pane: Pane = 'chat') {
    const mine = this.run, s = (await this.all())[id], f = s?.frames[name], app = this.app;
    if (this.run !== mine) throw new Cut();
    if (!f || !app) return;
    const parts = () => [...app.querySelectorAll<HTMLElement>(PARTS)];
    // Switching chats draws at once; from then on, what a frame adds comes in and what it moves slides.
    const goes = this.id === id && play === 'live' && !quiet(), tops = new Map<string, number>();
    if (this.id !== id || play === 'typing') this.seen.clear();
    else if (goes) parts().forEach((el) => { if (el.dataset.task && el.getClientRects().length) tops.set(nameOf(el), el.getBoundingClientRect().top); });
    this.id = id;
    app.innerHTML = (f.side ?? s.side) + f.rest;
    app.dataset.play = play;
    app.dataset.show = pane;
    app.style.removeProperty('--run');
    open(app);
    if (play === 'job') for (const p of ['.df-line', '.checklist li']) app.querySelectorAll<HTMLElement>(p).forEach((el, i) => el.style.setProperty('--i', String(i)));
    toEnd(app);
    let i = 0;
    parts().forEach((el) => {
      if (!el.getClientRects().length) return;
      const key = nameOf(el), was = tops.get(key), by = was === undefined ? 0 : was - el.getBoundingClientRect().top;
      if (goes && !this.seen.has(key)) { el.classList.add('new'); el.style.setProperty('--i', String(i++)); }
      else if (Math.abs(by) > 1) el.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
      this.seen.add(key);
    });
  }

  /** Brings the pointer to something and clicks it. */
  private async click(selector: string, ms = 750) {
    const el = this.app?.querySelector<HTMLElement>(selector);
    if (!el) return;
    const { hand } = this;
    if (!this.narrow) {
      const w = this.win.getBoundingClientRect(), r = el.getBoundingClientRect();
      const x = r.left - w.left + Math.min(r.width / 2, 90), y = r.top - w.top + r.height * 0.55;
      if (!hand.hasAttribute('data-on')) {
        hand.style.transition = 'none';
        hand.style.transform = `translate(${x - 170}px,${y + 120}px)`;
        hand.getBoundingClientRect();
      }
      hand.setAttribute('data-on', '');
      hand.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.2,1),opacity .25s`;
      hand.style.transform = `translate(${x}px,${y}px)`;
      await this.wait(ms + 60);
    }
    el.classList.add('press');
    await this.wait(180);
    el.classList.remove('press');
  }
  private noHand() { this.hand.removeAttribute('data-on'); }

  /** Writes a question into the message box and sends it. */
  private async ask(id: string, name: string) {
    // On a low screen the box is below the edge: nobody would see anything but an empty chat.
    const at = this.app?.querySelector('.composer')?.getBoundingClientRect();
    if (at?.height && at.bottom > document.documentElement.clientHeight) { this.id = id; return this.seen.clear(); }
    await this.put(id, name, 'typing');
    const text = (await this.all())[id].frames[name].typed, box = this.app?.querySelector('.composer'), line = box?.querySelector<HTMLElement>('.rich p');
    if (!text || !box || !line) return;
    await this.wait(500);
    box.querySelector('.send')?.removeAttribute('disabled');
    line.className = '';
    const step = Math.max(1, Math.round(text.length / 46));
    let row = 0;
    for (let n = 0; n < text.length;) {
      n = Math.min(text.length, n + step);
      line.textContent = text.slice(0, n);
      row ||= line.offsetHeight;
      // Too long for one row: the app gives the words a row of their own.
      if (line.offsetHeight > row * 1.45) box.classList.add('is-expanded');
      await this.wait(28);
    }
    await this.wait(260);
    await this.click('.composer .send', 560);
  }

  /** Plays one story from its question to its end. */
  async play(id: string) {
    this.stop();
    this.phone('');
    this.noHand();
    if (quiet()) {
      this.phone(id === 'trip' ? 'chat' : '');
      return this.put(id, 'done', 'still', /hub|code|move|plan/.test(id) ? 'pane' : 'chat');
    }
    const stories: Record<string, () => Promise<void>> = { hub: this.hub, plan: this.plan, money: this.money, movie: this.movie, shop: this.shop, code: this.code, move: this.together, trip: this.trip };
    try { await stories[id]?.call(this); } finally { this.noHand(); }
  }

  /** Goes to another chat the way you would: by its row in the sidebar. */
  async visit(id: string) {
    await this.wait(0);
    if (!quiet() && this.app?.querySelector('nav.side')?.getClientRects().length) await this.click(`.prow[data-go="${id}"]`, 900);
    return this.play(id);
  }

  private async hub() {
    const work = this.narrow ? 'pane' : 'chat';
    await this.ask('hub', 'idle');
    await this.put('hub', 'working0');
    this.noHand();
    await this.wait(1500);
    await this.put('hub', 'split');
    await this.wait(2400);
    if (this.narrow) { await this.put('hub', 'split', 'live', work); await this.wait(1200); }
    await this.click('.wrow .answers button');
    await this.put('hub', 'answered', 'live', work);
    this.noHand();
    await this.wait(2500);
    await this.put('hub', 'done', 'live', work);
    await this.wait(3000);
    await this.click('.wrow-acts .btn');
    await this.put('hub', 'merged', 'live');
    this.noHand();
    await this.wait(3600);
  }

  private async plan() {
    await this.ask('plan', 'done');
    await this.put('plan', 'working0');
    this.noHand();
    await this.wait(1500);
    await this.put('plan', 'done');
    if (this.narrow) { await this.wait(2200); await this.put('plan', 'done', 'live', 'pane'); }
    await this.wait(6200);
  }

  private async money() {
    await this.ask('money', 'done');
    await this.put('money', 'working0');
    this.noHand();
    await this.wait(1500);
    await this.put('money', 'done');
    await this.wait(3200);
    await this.click('[data-go=".answer0"]');
    await this.put('money', 'answer0');
    this.noHand();
    await this.wait(3400);
  }

  private async movie() {
    await this.ask('movie', 'idle');
    await this.put('movie', 'working0');
    this.noHand();
    await this.wait(1300);
    await this.put('movie', 'working1', 'live', this.narrow ? 'pane' : 'chat');
    this.app?.style.setProperty('--run', 'paused');
    await this.wait(1100);
    await this.click('.pn-acts .btn:last-child');
    await this.put('movie', 'large');
    this.noHand();
    await this.wait(5900);
    await this.put('movie', 'done');
  }

  private async shop() {
    await this.ask('shop', 'done');
    await this.put('shop', 'working0');
    this.noHand();
    await this.wait(1900);
    await this.put('shop', 'done');
    if (!this.narrow) return;
    await this.wait(3000);
    await this.put('shop', 'done', 'live', 'pane');
  }

  private async code() {
    await this.put('code', 'done', 'job', 'pane');
    await this.wait(5200);
    await this.click('.prw-main', 900);
    await this.put('code', 'merged');
    this.noHand();
  }

  private async together() {
    await this.ask('move', 'done');
    await this.put('move', 'working', 'group', 'pane');
    this.noHand();
    await this.wait(1200);
    const all = [...this.app?.querySelectorAll('.g-msg') ?? []], count = this.app?.querySelector<HTMLElement>('.main .g-replies b');
    for (const [i, el] of all.entries()) {
      el.classList.add('is-in');
      if (count) count.textContent = i ? `${i + 1} replies` : '1 reply';
      if (this.app) toEnd(this.app);
      await this.wait(1450);
    }
    await this.put('move', 'done', 'still', 'pane');
  }

  private async trip() {
    this.phone('list');
    await this.ask('trip', 'done');
    await this.put('trip', 'working0');
    this.noHand();
    await this.wait(1400);
    await this.put('trip', 'working1');
    await this.wait(1500);
    await this.put('trip', 'done');
    await this.wait(700);
    this.phone('chat');
    await this.wait(3000);
    this.phone('tap');
    await this.wait(480);
    this.phone('answered');
    await this.put('trip', 'answer0');
  }

  /** Shows a chat somebody picked, or the answer they gave. */
  async show(id: string, name = 'done') {
    this.stop();
    this.phone(id === 'trip' ? (name === 'done' ? 'chat' : 'answered') : '');
    this.noHand();
    const s = (await this.all())[id];
    if (name === 'done' && s?.frames.working0 && !quiet()) {
      await this.put(id, 'working0');
      await this.wait(1100);
    }
    await this.put(id, name, quiet() ? 'still' : 'live', this.narrow && name === 'done' && /hub|code|move|plan/.test(id) ? 'pane' : 'chat');
  }

  /** Somebody has taken over: what is on show finishes at once and stays. */
  async settle(id: string) {
    const { play, show } = this.app?.dataset ?? {};
    this.stop();
    this.phone('');
    this.noHand();
    if (play !== 'still') await this.put(id, 'done', 'still', show as Pane);
  }
}
