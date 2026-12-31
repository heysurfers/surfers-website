/** A chat of the landing: what you ask, and each screen of the answer. `make app-window` writes them. */
interface Scene { ask: string; frames: Record<string, string> }
export type Scenes = Record<string, Scene>;

/** What the chat is doing. scripts/app/window.css moves the app's parts by it. */
type Play = 'typing' | 'live' | 'still';
/** What a narrow page shows: the chat, or what is open beside it. */
type Pane = 'chat' | 'pane';

/** Thrown when a story is cut short by another one, or by the visitor. */
class Cut extends Error {}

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

/** What comes in by itself: the parts of a chat, and the App that opens beside it. */
const PARTS = '.chatcol > *, .aw';
/** The same part in two frames has the same name. */
const nameOf = (el: HTMLElement) => (el.matches('.aw, .activity') ? el.classList[0] : el.classList[0] + el.textContent);

/** Plays the stories on the landing: writes the question, sends it, and puts the app's own screens of the answer in order. */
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

  /** Puts one screen of a story on the page. */
  private async put(id: string, name: string, play: Play = 'live', pane: Pane = 'chat') {
    const mine = this.run, html = (await this.all())[id]?.frames[name], app = this.app;
    if (this.run !== mine) throw new Cut();
    if (!html || !app) return;
    const goes = this.id === id && play === 'live' && !quiet();
    if (this.id !== id || play === 'typing') this.seen.clear();
    this.id = id;
    const dock = () => app.querySelector<HTMLElement>('.main .dock'), was = dock()?.getBoundingClientRect();
    app.innerHTML = html;
    app.dataset.play = play;
    app.dataset.show = pane;
    open(app);
    toEnd(app);
    // The message box goes from the middle of the page to the end of the chat, and back for the next question.
    const now = dock()?.getBoundingClientRect();
    if (was?.height && now?.height && !quiet() && Math.abs(was.top - now.top) + Math.abs(was.left - now.left) > 2) {
      dock()!.animate([{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px)` }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.3,.8,.2,1)', composite: 'add' });
    }
    let i = 0;
    app.querySelectorAll<HTMLElement>(PARTS).forEach((el) => {
      if (!el.getClientRects().length) return;
      const key = nameOf(el);
      if (goes && !this.seen.has(key)) { el.classList.add('new'); el.style.setProperty('--i', String(i++)); }
      this.seen.add(key);
    });
  }

  /** Brings the pointer to the Send button and clicks it. */
  private async send() {
    const el = this.app?.querySelector<HTMLElement>('.composer .send'), { hand } = this;
    if (!el) return;
    if (!this.narrow) {
      const w = this.win.getBoundingClientRect(), r = el.getBoundingClientRect();
      const x = r.left - w.left + r.width / 2, y = r.top - w.top + r.height * 0.55;
      hand.style.transition = 'none';
      hand.style.transform = `translate(${x - 170}px,${y + 120}px)`;
      hand.getBoundingClientRect();
      hand.setAttribute('data-on', '');
      hand.style.transition = 'transform .56s cubic-bezier(.45,.05,.2,1),opacity .25s';
      hand.style.transform = `translate(${x}px,${y}px)`;
      await this.wait(620);
    }
    el.classList.add('press');
    await this.wait(180);
    el.classList.remove('press');
  }
  private noHand() { this.hand.removeAttribute('data-on'); }

  /** Writes a question into the message box and sends it. */
  private async ask(id: string) {
    // On a low screen the box is below the edge: nobody would see anything but an empty chat.
    const at = this.app?.querySelector('.composer')?.getBoundingClientRect();
    if (at?.height && at.bottom > document.documentElement.clientHeight) { this.id = id; return this.seen.clear(); }
    await this.put(id, 'done', 'typing');
    const text = (await this.all())[id].ask, box = this.app?.querySelector('.composer'), line = box?.querySelector<HTMLElement>('.rich p');
    if (!box || !line) return;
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
    await this.send();
  }

  /** Plays one story from its question to its answer. False when something else took over. */
  async play(id: string): Promise<boolean> {
    this.stop();
    this.noHand();
    try {
      const beside = /plan|money/.test(id);
      if (quiet()) { await this.put(id, 'done', 'still', beside ? 'pane' : 'chat'); return true; }
      await this.ask(id);
      await this.put(id, 'working0');
      this.noHand();
      await this.wait(1500);
      // The browser it uses, for as long as it takes to pick two seats.
      if (id === 'movie') { await this.put(id, 'large'); await this.wait(5600); }
      await this.put(id, 'done');
      if (beside && this.narrow) { await this.wait(2200); await this.put(id, 'done', 'live', 'pane'); }
      return true;
    } catch (e) {
      if (e instanceof Cut) return false;
      throw e;
    } finally { this.noHand(); }
  }

  /** Shows what an answer that somebody clicked gets back. */
  async answer(name: string) {
    this.stop();
    this.noHand();
    await this.put(this.id, name, quiet() ? 'still' : 'live').catch((e) => { if (!(e instanceof Cut)) throw e; });
  }
}
