'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { built } from './window';
import { APP_SAYS, APP_WINDOW_V } from '@/lib/app-crew';
import { ASKS } from '@/lib/asks';
import { Film, open, quiet, type Scenes } from '@/lib/film';

let scenes: Promise<Scenes> | null = null;
/** Every screen of every story. Fetched once the page is up. */
function load() {
  scenes ??= fetch(`/app/scenes.json?v=${APP_WINDOW_V}`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  scenes.catch(() => { scenes = null; });
  return scenes;
}

/**
 * The app without a window round it: its message box in the middle of the page, and what comes back. The first question
 * plays once by itself; the rest is up to you. `cats` are who takes each one, in the order of ASKS.
 */
export function Ask({ cats }: { cats: ReactNode[] }) {
  const live = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const film = useRef<Film | null>(null);
  /** Somebody has picked a question, or clicked in the chat. */
  const mine = useRef(false);
  const still = useRef(false);
  const [at, setAt] = useState(ASKS[0].id);
  const [run, setRun] = useState<'' | 'on' | 'held'>('');
  /** What is read out: only ever something you picked, so the page doesn't talk over a screen reader. */
  const [said, setSaid] = useState('');

  const play = useCallback(async (id: string) => {
    still.current = false;
    setAt(id);
    setRun(quiet() ? '' : 'on');
    if (await film.current?.play(id).catch(() => true)) setRun('');
  }, []);

  useEffect(() => {
    const el = live.current, box = win.current;
    if (!el || !box) return;
    open(box);
    const root = box.querySelector('.win-app')?.shadowRoot;
    if (!root) return;
    let seen = false, gone = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.2 });
    io.observe(box);
    const got = film.current = new Film(box, load, () => still.current || !seen || document.hidden);
    const app = got.app!;

    /** The cat sits on the message box while you ask, and hops onto what came back. */
    const place = () => {
      const L = el.getBoundingClientRect(), W = box.getBoundingClientRect(), wide = el.querySelector<HTMLElement>('.one')!.offsetWidth;
      const shown = (s: string) => [...root.querySelectorAll<HTMLElement>(s)].find((x) => x.getClientRects().length);
      const made = shown('.aw') ?? shown('.cm-body'), dock = shown('.main .dock'), line = shown('.main .composer');
      let x = W.right - wide - 34, y = W.top + (made?.matches('.aw') ? 14 : 2);
      if (!made && line && dock) {
        // Where the box will be once it has slid there.
        const slides = dock.getAnimations().map((a) => [a, a.currentTime] as const);
        slides.forEach(([a]) => { a.currentTime = 799; });
        const b = line.getBoundingClientRect();
        slides.forEach(([a, t]) => { a.currentTime = t; });
        x = b.left + b.width * 0.8 - wide / 2;
        y = b.top;
      }
      el.style.setProperty('--cx', `${Math.round(x - L.left)}px`);
      el.style.setProperty('--cy', `${Math.round(y - L.top)}px`);
    };
    const watch = new MutationObserver(() => { place(); el.dataset.play = app.dataset.play; });
    watch.observe(app, { attributes: true, subtree: true, attributeFilter: ['data-play', 'class'] });
    const fit = new ResizeObserver(place);
    fit.observe(box);
    const sheet = root.querySelector('link');
    sheet?.addEventListener('load', place);
    if (quiet()) app.dataset.play = 'still';
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => { el.dataset.up = ''; }));

    // An answer in the chat does what it does in the app.
    const click = (e: Event) => {
      const to = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go;
      if (!to) return;
      mine.current = true;
      setRun('');
      void got.answer(to.slice(1));
    };
    root.addEventListener('click', click);
    const first = setTimeout(async () => {
      if (quiet() || !(await load().catch(() => null)) || gone || mine.current) return;
      void play(ASKS[0].id);
    }, 1100);
    return () => {
      gone = true;
      clearTimeout(first);
      got.stop();
      [io, watch, fit].forEach((x) => x.disconnect());
      sheet?.removeEventListener('load', place);
      root.removeEventListener('click', click);
    };
  }, [play]);

  return (
    <div className="live" ref={live} data-play="typing">
      {ASKS.map((a, i) => <span key={a.id} className="one" data-on={a.id === at || undefined}>{cats[i]}</span>)}
      <div className="win" ref={win} aria-hidden="true">
        <div className="win-app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: built('plan') }} />
        <svg className="hand" viewBox="0 0 20 28"><path d="M2 2V21L7 16.5 10.5 25 14 23.5 10.5 15.5H17Z" /></svg>
      </div>
      <div className="tries" role="group" aria-label="Things to ask">
        {ASKS.map((a) => {
          const on = a.id === at && run;
          return (
            <button key={a.id} type="button" aria-pressed={a.id === at} aria-label={on ? `${a.say}: ${on === 'on' ? 'pause' : 'go on'}` : undefined} onClick={() => {
              mine.current = true;
              if (on) { still.current = on === 'on'; return setRun(on === 'on' ? 'held' : 'on'); }
              setSaid(APP_SAYS[a.id]);
              void play(a.id);
            }}>
              <svg viewBox="0 0 10 10" aria-hidden="true"><path d={on === 'on' ? 'M2 1h2v8H2zM6 1h2v8H6z' : 'M2.5 1v8L9 5Z'} /></svg>
              {a.say}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}
