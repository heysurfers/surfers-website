'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { APP_SAYS, APP_WINDOW_V } from '@/lib/app-crew';
import { Film, open, quiet, toEnd, wasCut, type Scenes } from '@/lib/film';
import { CAST, STORIES, TOUR } from '@/lib/stories';

type Piece = 'limits' | 'ais' | 'ask' | 'routines' | 'note' | 'beside' | 'emoji';

/** The app's page: its styles, then what it shows. Hidden until the styles are in (scripts/app/window.css shows it). */
const shell = (inside: string, frame: string) =>
  `<template shadowrootmode="open"><style>.${frame}{visibility:hidden}</style><link rel="stylesheet" href="/app/window.css?v=${APP_WINDOW_V}"><div class="${frame}">${inside}</div></template>`;

/**
 * Markup copied from the app, only while the page is being built. In the browser it is already in the HTML, so it stays
 * out of the script: React leaves the inside of these elements alone.
 */
function built(what: 'plan' | 'movie' | Piece): string {
  if (typeof window !== 'undefined') return '';
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const html = require('@/lib/app-window.json') as Record<string, string>;
  if (what !== 'plan' && what !== 'movie') return shell(html[what], 'bit');
  // The first window has the app's sidebar; the one beside the chapters has it closed, to leave room for the work.
  return shell(`<div class="app${what === 'plan' ? '' : ' side-closed'}" style="${html.style}">${html[what]}</div>`, 'frame');
}

/** Holds what moves in a piece until you reach it. */
export function startPiece(el: HTMLElement): (() => void) | undefined {
  if (el.parentElement) open(el.parentElement);
  if (quiet() || el.getBoundingClientRect().top < innerHeight * 0.8) return;
  el.classList.add('wait');
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    el.classList.remove('wait');
    io.disconnect();
  }, { threshold: 0.3 });
  io.observe(el);
  return () => io.disconnect();
}

/** One piece of the app on its own, the size it is there. */
export function Bit({ what }: { what: Piece }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => (host.current ? startPiece(host.current) : undefined), []);
  return <div ref={host} className="piece" aria-hidden="true" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: built(what) }} />;
}

let scenes: Promise<Scenes> | null = null;
/** Every frame of every story. Fetched once the page is up. */
function load() {
  scenes ??= fetch(`/app/scenes.json?v=${APP_WINDOW_V}`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  scenes.catch(() => { scenes = null; });
  return scenes;
}

/** A Mac window with the app in it, as large as the app is on a Mac. */
const Mac = ({ what, win }: { what: 'plan' | 'movie'; win: RefObject<HTMLDivElement | null> }) => (
  <div className="win" ref={win} aria-hidden="true">
    <div className="win-app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: built(what) }} />
    <span className="lights"><i /><i /><i /></span>
    <svg className="hand" viewBox="0 0 20 28"><path d="M2 2V21L7 16.5 10.5 25 14 23.5 10.5 15.5H17Z" /></svg>
  </div>
);

const Hold = ({ paused, onClick }: { paused: boolean; onClick: () => void }) => (
  <button type="button" className="hold" aria-label={paused ? 'Play' : 'Pause'} onClick={onClick}>
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? 'M5 3.2v9.6L13 8Z' : 'M4.5 3.5h2.4v9H4.5zM9.1 3.5h2.4v9H9.1z'} /></svg>
  </button>
);

type PhoneScreen = '' | 'list' | 'chat' | 'tap' | 'answered';

/** Gets a window going: opens its shadow root, and gives back its film. `clicked` hears where a click in it goes. */
function begin(win: HTMLElement, held: () => boolean, clicked: (to: string, film: Film) => void, phone?: (on: PhoneScreen) => void) {
  const host = win.querySelector<HTMLElement>('.win-app');
  if (!host) return;
  open(win);
  const root = host.shadowRoot;
  if (!root) return;
  toEnd(root);
  let seen = false;
  const sheet = root.querySelector('link'), styled = () => toEnd(root);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.2 });
  const film = new Film(win, load, () => held() || !seen || document.hidden, phone);
  const click = (e: Event) => clicked((e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go ?? '', film);
  sheet?.addEventListener('load', styled);
  io.observe(win);
  root.addEventListener('click', click);
  return { film, end: () => { film.stop(); io.disconnect(); root.removeEventListener('click', click); sheet?.removeEventListener('load', styled); } };
}

/** Runs something that another click, or the visitor, may cut short. */
const go = (what: Promise<void>) => void what.catch((e) => { if (!wasCut(e)) throw e; });

/**
 * The first window: the whole app at work, one crew member after another, until you pick one or click in the window. From
 * then on it is yours: chats, answers and the Merge button do what they do in the app.
 */
export function Hero({ cats }: { cats: ReactNode[] }) {
  const win = useRef<HTMLDivElement>(null);
  const film = useRef<Film | null>(null);
  const still = useRef(false);
  const touring = useRef(false);
  /** The chat on show, which may be one that none of the cats on the window stands for. */
  const now = useRef(TOUR[0]);
  const [at, setAt] = useState(TOUR[0]);
  const [paused, setPaused] = useState(false);
  /** What is read out: only ever something you picked, so the tour doesn't talk over a screen reader. */
  const [said, setSaid] = useState('');

  /** Goes to a chat somebody picked, which ends the tour. */
  const pick = useCallback((id: string) => {
    touring.current = false;
    now.current = id;
    setAt(id);
    setSaid(APP_SAYS[id] ?? '');
  }, []);

  useEffect(() => {
    if (!win.current) return;
    const got = begin(win.current, () => still.current, (to, f) => {
      const was = touring.current;
      touring.current = false;
      if (!to) { if (was) go(f.settle(now.current)); return; }
      if (to[0] === '.') return go(f.show(now.current, to.slice(1)));
      pick(to);
      go(f.show(to));
    });
    if (!got) return;
    film.current = got.film;
    let gone = false;
    void (async () => {
      await new Promise((r) => setTimeout(r, 300));
      if (gone || !(await load().catch(() => null)) || gone || quiet() || now.current !== TOUR[0]) return;
      touring.current = true;
      // The finished screen first, so it is plain what this is; then the next ones, from their question.
      await new Promise((r) => setTimeout(r, 6500));
      try {
        for (let i = 1; touring.current && !gone; i = (i + 1) % TOUR.length) {
          now.current = TOUR[i];
          setAt(TOUR[i]);
          await got.film.visit(TOUR[i]);
        }
      } catch (e) { if (!wasCut(e)) throw e; }
    })();
    return () => { gone = true; touring.current = false; got.end(); };
  }, [pick]);

  return (
    <div className="live" data-held={paused || undefined}>
      <span className="sun" />
      <div className="ledge" role="group" aria-label="The crew in this window: pick one to see its chat">
        {CAST.map((c, i) => (
          <button key={c.id} type="button" aria-pressed={c.id === at} style={{ '--i': i } as CSSProperties} onClick={() => {
            still.current = false;
            setPaused(false);
            pick(c.id);
            if (film.current) go(film.current.play(c.id));
          }}>
            <span className="tag">{c.name}</span>
            {cats[i]}
          </button>
        ))}
      </div>
      <Mac what="plan" win={win} />
      <Hold paused={paused} onClick={() => { still.current = !paused; setPaused(!paused); }} />
      <p className="sr-only">{APP_SAYS.plan}</p>
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}

/** The iPhone app's own screens: the crew, then the chat, before and after an answer is tapped on it. */
function Phone({ on }: { on: PhoneScreen }) {
  const shot = (name: string) => {
    const set = (theme: string) => `/iphone/${name}-${theme}-600.webp 600w, /iphone/${name}-${theme}-900.webp 900w`;
    return (
      <picture className={name}>
        <source media="(prefers-color-scheme: dark)" srcSet={set('dark')} sizes="300px" />
        {/* The files are already made in the sizes the page needs, light and dark. */}
        <img src={`/iphone/${name}-light-600.webp`} srcSet={set('light')} sizes="300px" width={600} height={1303} alt="" decoding="async" />
      </picture>
    );
  };
  return <div className="phone" data-on={on || undefined} aria-hidden="true">{shot('list')}{shot('chat')}{shot('answered')}<i /></div>;
}

/** The window beside the chapters: it stays while they go by, and plays the one in the middle of the screen. */
export function Stage({ company }: { company: ReactNode[] }) {
  const win = useRef<HTMLDivElement>(null);
  const film = useRef<Film | null>(null);
  const still = useRef(false);
  const [at, setAt] = useState(STORIES[0].id);
  const [paused, setPaused] = useState(false);
  const [phone, setPhone] = useState<PhoneScreen>('');
  /** The iPhone's pictures wait until you are nearly at its chapter. */
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = win.current, story = el?.closest<HTMLElement>('.story');
    if (!el || !story) return;
    let now = -1;
    const got = begin(el, () => still.current, (to, f) => {
      if (to[0] === '.' && now >= 0) go(f.show(STORIES[now].id, to.slice(1)));
    }, setPhone);
    if (!got) return;
    film.current = got.film;
    story.dataset.live = '';
    const list = [...story.querySelectorAll<HTMLElement>('.chapter')];
    const look = () => {
      const box = story.getBoundingClientRect(), H = document.documentElement.clientHeight;
      if (box.top > H * 0.55 || box.bottom < 0) return;
      const line = H * (story.clientWidth < 760 ? 0.76 : 0.55);
      let best = 0;
      list.forEach((c, i) => { if (c.getBoundingClientRect().top < line) best = i; });
      if (best === now) return;
      now = best;
      if (now >= 2) setNear(true);
      story.dataset.at = String(now);
      list.forEach((c, i) => c.toggleAttribute('data-on', i === now));
      still.current = false;
      setPaused(false);
      setAt(STORIES[now].id);
      go(got.film.play(STORIES[now].id));
    };
    document.addEventListener('scroll', look, { passive: true, capture: true });
    look();
    return () => { document.removeEventListener('scroll', look, { capture: true }); got.end(); };
  }, []);

  return (
    <div className="stage" data-held={paused || undefined}>
      <div className="panel">
        <div className="set" data-story={at}>
          <span className="company">{company.map((cat, i) => <span key={i} data-on={STORIES[i].id === at || undefined}>{cat}</span>)}</span>
          <Mac what="movie" win={win} />
          {near && <Phone on={phone} />}
        </div>
      </div>
      <Hold paused={paused} onClick={() => { still.current = !paused; setPaused(!paused); }} />
    </div>
  );
}
