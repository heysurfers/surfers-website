/** What a frame of a story holds: the app's sidebar when it differs from the story's own, and the rest of its window. */
interface Frame { side?: string; rest: string }
export interface Scene { side: string; before?: string; frames: Record<string, Frame> }
export type Scenes = Record<string, Scene>;

/** What the window is doing. scripts/app/window.css moves the app's parts by it. */
type Play = 'typing' | 'working' | 'step' | 'done' | 'answer' | 'group' | 'job' | 'still';
type Pane = 'chat' | 'pane';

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

/**
 * Plays the stories in the hero's window. It only ever shows the app's own screens, puts them in order, and moves a
 * camera over them: `.cam` is the whole window, scaled and slid inside its frame (`win`).
 */
export class Film {
  /** Goes up whenever something else takes over; a story that sees it change stops. */
  private run = 0;

  constructor(
    private win: HTMLElement,
    private all: () => Promise<Scenes>,
    /** Whether to hold everything: out of sight, or paused. */
    private held: () => boolean,
    /** Shows the iPhone beside the window, before or after the answer is tapped on it. */
    private phone: (on: '' | 'chat' | 'tap' | 'answered') => void,
  ) {}

  private get cam() { return this.win.querySelector<HTMLElement>('.cam')!; }
  private get hand() { return this.win.querySelector<HTMLElement>('.hand')!; }
  get app() { return this.win.querySelector('.win-app')?.shadowRoot?.querySelector<HTMLElement>('.app') ?? null; }
  private get narrow() { return this.win.clientWidth < 760; }

  /** Ends whatever is playing. */
  stop() { return ++this.run; }

  private async wait(ms: number) {
    const mine = this.run;
    await pause(ms);
    while (this.run === mine && this.held()) await pause(200);
    if (this.run !== mine) throw new Cut();
  }

  /** Puts one frame of a story in the window. */
  async put(id: string, name: string, play: Play, pane: Pane = 'chat') {
    const mine = this.run, s = (await this.all())[id], f = s?.frames[name], app = this.app;
    if (this.run !== mine) throw new Cut();
    if (!f || !app) return;
    const opens = play === 'done' && app.dataset.play !== 'done' && !app.querySelector('.aw');
    app.innerHTML = (f.side ?? s.side) + f.rest;
    app.dataset.play = play;
    app.dataset.show = pane;
    app.toggleAttribute('data-open', opens);
    app.style.removeProperty('--run');
    open(app);
    const parts = play === 'job' ? ['.df-code > *', '.checklist li'] : ['.reply .ab > p, .reply .ab li, .reply .choose, .reply .choice'];
    for (const p of parts) app.querySelectorAll<HTMLElement>(p).forEach((el, i) => el.style.setProperty('--i', String(i)));
    toEnd(app);
  }

  /** Where something is in the window, before the camera: its box, in the frame's own pixels. */
  private place(el: Element) {
    const c = this.cam.getBoundingClientRect(), k = c.width / this.win.clientWidth, r = el.getBoundingClientRect();
    return { x: (r.left - c.left) / k, y: (r.top - c.top) / k, w: r.width / k, h: r.height / k };
  }

  /**
   * Moves the camera onto something, as close as `zoom` and no closer than it still fits. `left` keeps to where its text
   * starts; `top` is for tall things that are read from the top.
   */
  look(selector: string, { zoom = 1.7, left = false, top = false, ms = 1000 } = {}) {
    const el = this.app?.querySelector(selector);
    if (!el) return;
    const p = this.place(el), W = this.win.clientWidth, H = this.win.clientHeight;
    if (this.narrow) zoom = Math.min(zoom, 1.16);
    const z = Math.max(1, left ? zoom : Math.min(zoom, (W * 0.94) / p.w, top ? zoom : (H * 0.94) / p.h));
    const inside = (at: number, size: number) => Math.min(0, Math.max(size - z * size, at));
    this.move(inside(left ? W * 0.07 - z * p.x : W / 2 - z * (p.x + p.w / 2), W), inside(top ? H * 0.04 - z * p.y : H / 2 - z * (p.y + p.h / 2), H), z, ms);
  }

  /** Back to the whole window. */
  out(ms = 1000) { this.move(0, 0, 1, ms); }

  private move(x: number, y: number, z: number, ms: number) {
    const { style } = this.cam;
    style.transition = ms ? `transform ${ms}ms cubic-bezier(.45,.05,.15,1)` : 'none';
    style.transform = z === 1 ? 'none' : `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(3)})`;
  }

  /** Brings the pointer to something and clicks it. */
  private async click(selector: string, { ms = 700, x = 0.5 } = {}) {
    const el = this.app?.querySelector<HTMLElement>(selector);
    if (!el || this.narrow) return;
    const p = this.place(el), { hand } = this;
    if (!hand.hasAttribute('data-on')) {
      hand.style.transition = 'none';
      hand.style.transform = `translate(${p.x + p.w * x + 150}px,${p.y + p.h + 90}px)`;
      hand.getBoundingClientRect();
    }
    hand.setAttribute('data-on', '');
    hand.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.2,1),opacity .25s`;
    hand.style.transform = `translate(${p.x + p.w * x}px,${p.y + p.h * 0.55}px)`;
    await this.wait(ms + 60);
    el.classList.add('press');
    await this.wait(170);
    el.classList.remove('press');
  }
  private noHand() { this.hand.removeAttribute('data-on'); }

  /** Writes a question into the message box, up close, and sends it. */
  private async ask(id: string, name: string) {
    const s = (await this.all())[id];
    await this.put(id, name, 'typing');
    const line = this.app?.querySelector<HTMLElement>('.main .composer .rich p'), send = this.app?.querySelector<HTMLElement>('.main .composer .send');
    const words = Object.values(s.frames)[0].rest.match(/class="user-msg"[^>]*><div class="bubble"[^>]*><p>([^<]*)/)?.[1] ?? '';
    if (!line || !send || !words) return;
    const text = new DOMParser().parseFromString(words, 'text/html').body.textContent ?? '';
    // Until it has answered, the sidebar shows the last thing it said before.
    const row = this.app?.querySelector('.prow[aria-current] .prow-line > span');
    if (row && s.before) row.textContent = s.before;
    if (line.getBoundingClientRect().bottom > innerHeight) return this.wait(500);
    this.look('.main .composer', { zoom: 1.5, left: true, ms: 900 });
    await this.wait(700);
    line.className = '';
    send.removeAttribute('disabled');
    const step = Math.max(1, Math.round(text.length / 42));
    for (let n = 0; n < text.length;) {
      n = Math.min(text.length, n + step);
      line.textContent = text.slice(0, n);
      await this.wait(26);
    }
    this.out(700);
    await this.wait(260);
    await this.click('.main .composer .send', { ms: 560 });
  }

  /** Plays one story from its question to its end. */
  async play(id: string) {
    this.stop();
    this.phone('');
    this.noHand();
    if (quiet()) { this.out(0); return this.put(id, 'done', 'still', id === 'projects' || id === 'move' ? 'pane' : 'chat'); }
    const stories: Record<string, () => Promise<void>> = { movie: this.movie, shop: this.shop, projects: this.projects, move: this.together, trip: this.trip };
    try { await stories[id]?.call(this); } finally { this.noHand(); }
  }

  private async movie() {
    await this.ask('movie', 'idle');
    await this.put('movie', 'working0', 'working');
    this.noHand();
    await this.wait(1500);
    await this.put('movie', 'working1', 'step', 'pane');
    this.app?.style.setProperty('--run', 'paused');
    await this.wait(620);
    this.look('.cm-screen', { zoom: 2.5, ms: 1100 });
    await this.wait(500);
    this.app?.style.setProperty('--run', 'running');
    await this.wait(5500);
    this.out(1100);
    await this.wait(250);
    await this.put('movie', 'done', 'done');
    await this.wait(4000);
  }

  private async shop() {
    await this.ask('shop', 'done');
    await this.put('shop', 'working0', 'working');
    this.noHand();
    await this.wait(1900);
    await this.put('shop', 'done', 'done', this.narrow ? 'pane' : 'chat');
    await this.wait(700);
    this.look('.aw', { zoom: 1.8, top: true, ms: 1200 });
    await this.wait(3700);
    this.out(1100);
    await this.wait(this.narrow ? 700 : 3000);
    if (this.narrow) { await this.put('shop', 'done', 'done'); await this.wait(2600); }
  }

  private async projects() {
    this.out(700);
    await this.put('projects', 'done', 'job', 'pane');
    await this.wait(450);
    this.look('.prw-diff, .df-code', { zoom: 1.7, top: true, ms: 1100 });
    await this.wait(2700);
    this.out(1100);
    await this.wait(2100);
    if (this.narrow) await this.put('projects', 'done', 'still');
    this.look('.next-card', { zoom: 1.6, ms: 900 });
    await this.wait(this.narrow ? 1100 : 500);
    await this.click('.next-card .choice', { ms: 800 });
    await this.put('projects', 'merged', 'answer');
    this.out(1100);
    await this.wait(700);
    this.noHand();
    await this.wait(4200);
  }

  private async together() {
    await this.ask('move', 'done');
    await this.put('move', 'working', 'group', 'pane');
    this.noHand();
    await this.wait(900);
    this.look('.g-panel', { zoom: 1.45, top: true, ms: 1100 });
    await this.wait(450);
    const all = [...this.app?.querySelectorAll('.g-msg') ?? []], count = this.app?.querySelector<HTMLElement>('.main .g-replies b');
    for (const [i, el] of all.entries()) {
      el.classList.add('is-in');
      if (count) count.textContent = i ? `${i + 1} replies` : '1 reply';
      if (this.app) toEnd(this.app);
      if (i > 1) this.look('.g-msg.is-in:nth-last-child(1 of .is-in)', { zoom: 1.45, ms: 700 });
      await this.wait(1350);
    }
    await this.put('move', 'done', 'still', 'pane');
    await this.wait(700);
    this.out(1200);
    await this.wait(2600);
  }

  private async trip() {
    await this.ask('trip', 'done');
    await this.put('trip', 'working0', 'working');
    this.noHand();
    await this.wait(1400);
    await this.put('trip', 'working1', 'step');
    await this.wait(1500);
    await this.put('trip', 'done', 'done');
    await this.wait(2600);
    this.phone('chat');
    await this.wait(1900);
    this.phone('tap');
    await this.wait(480);
    this.phone('answered');
    await this.put('trip', 'answer0', 'answer');
    await this.wait(4600);
    this.phone('');
    await this.wait(500);
  }

  /** Shows a chat somebody picked, or the answer they gave, without the camera. */
  async show(id: string, name = 'done') {
    this.stop();
    this.phone('');
    this.noHand();
    this.out(600);
    const s = (await this.all())[id];
    if (name === 'done' && s?.frames.working0 && !quiet()) {
      await this.put(id, 'working0', 'working');
      await this.wait(1100);
    }
    const beside = this.narrow && (id === 'projects' || id === 'move');
    await this.put(id, name, quiet() ? 'still' : name === 'done' ? 'done' : 'answer', beside && name === 'done' ? 'pane' : 'chat');
  }

  /** Somebody has taken over: what is on show finishes at once and stays. */
  async settle(id: string) {
    const doing = this.app?.dataset.play;
    this.stop();
    this.phone('');
    this.noHand();
    this.out(600);
    if (/typing|working|step|group|job/.test(doing ?? '')) await this.put(id, 'done', 'still', this.app?.dataset.show as Pane);
  }
}
