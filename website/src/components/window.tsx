'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { APP_SAYS, APP_WINDOW_V } from '@/lib/app-crew';
import { Film, open, quiet, toEnd, wasCut, type Scenes } from '@/lib/film';
import { STORIES } from '@/lib/stories';
import { useEyes } from './use-eyes';

type Piece = 'limits' | 'ais' | 'ask' | 'routines' | 'note';

/** The app's page: its styles, then what it shows. Hidden until the styles are in (scripts/app/window.css shows it). */
const shell = (inside: string, frame: string) =>
  `<template shadowrootmode="open"><style>.${frame}{visibility:hidden}</style><link rel="stylesheet" href="/app/window.css?v=${APP_WINDOW_V}"><div class="${frame}">${inside}</div></template>`;

/**
 * Markup copied from the app, only while the page is being built. In the browser it is already in the HTML, so it stays
 * out of the script: React leaves the inside of these elements alone.
 */
function built(what: 'first' | Piece): string {
  if (typeof window !== 'undefined') return '';
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const html = (require('@/lib/app-window.json') as Record<string, string>)[what];
  return what === 'first' ? shell(`<div class="app" style="--side-w:302px">${html}</div>`, 'frame') : shell(html, 'bit');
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

/** The iPhone app's own screen, before and after an answer is tapped on it. */
function Phone({ on }: { on: string }) {
  const shot = (name: string) => {
    const set = (theme: string) => `/iphone/${name}-${theme}-440.webp 440w, /iphone/${name}-${theme}-880.webp 880w`;
    return (
      <picture className={name}>
        <source media="(prefers-color-scheme: dark)" srcSet={set('dark')} sizes="240px" />
        {/* The files are already made in the sizes the page needs, light and dark. */}
        <img src={`/iphone/${name}-light-440.webp`} srcSet={set('light')} sizes="240px" width={440} height={955} alt="" decoding="async" />
      </picture>
    );
  };
  return <div className="phone" data-on={on || undefined} aria-hidden="true">{shot('chat')}{shot('answered')}<i /></div>;
}

/**
 * The hero: the app at work, one story after another, until you pick one or click in the window. From then on it is
 * yours: chats, answers and the Merge button do what they do in the app.
 */
export function Show({ faces }: { faces: ReactNode[] }) {
  const box = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const film = useRef<Film | null>(null);
  const seen = useRef(true);
  const still = useRef(false);
  const touring = useRef(false);
  /** The chat on show, which may be one the tabs don't have. */
  const now = useRef(STORIES[0].id);
  const [at, setAt] = useState(STORIES[0].id);
  /** Whether the story on show is playing: its tab fills up while it does. */
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phone, setPhone] = useState('');
  const [ready, setReady] = useState(false);
  /** What is read out: only ever something you picked, so the tour doesn't talk over a screen reader. */
  const [said, setSaid] = useState('');
  useEyes(tabs);

  const play = useCallback(async (id: string) => {
    now.current = id;
    setAt(id);
    setPlaying(!quiet());
    await film.current?.play(id);
    setPlaying(false);
  }, []);

  /** Runs something of the visitor's, which ends the tour. */
  const yours = useCallback((what: () => Promise<void> | undefined) => {
    touring.current = false;
    setPlaying(false);
    void Promise.resolve(what()).catch((e) => { if (!wasCut(e)) throw e; });
  }, []);

  useEffect(() => {
    const el = win.current, app = el?.querySelector<HTMLElement>('.win-app');
    if (!el || !app?.parentElement) return;
    open(app.parentElement);
    const root = app.shadowRoot;
    if (!root) return;
    toEnd(root);
    const sheet = root.querySelector('link'), styled = () => toEnd(root);
    sheet?.addEventListener('load', styled);
    const f = film.current = new Film(el, load, () => still.current || !seen.current || document.hidden, setPhone);
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.2 });
    io.observe(el);

    const click = (e: Event) => {
      const to = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go;
      if (!to) { if (touring.current) yours(() => f.settle(now.current)); return; }
      if (to.startsWith('answer') || to === 'merged') return yours(() => f.show(now.current, to));
      now.current = to === 'crews' ? STORIES[0].id : to;
      if (STORIES.some((s) => s.id === now.current)) setAt(now.current);
      setSaid(APP_SAYS[now.current] ?? '');
      yours(() => f.show(now.current));
    };
    root.addEventListener('click', click);

    let gone = false;
    void (async () => {
      await new Promise((r) => setTimeout(r, 300));
      if (gone || !(await load().catch(() => null)) || gone) return;
      setReady(true);
      if (quiet()) return;
      touring.current = true;
      // The finished screen first, so it is plain what this is; then how it got there.
      await new Promise((r) => setTimeout(r, 1900));
      try {
        for (let i = 0; touring.current && !gone; i = (i + 1) % STORIES.length) await play(STORIES[i].id);
      } catch (e) { if (!wasCut(e)) throw e; }
    })();
    return () => {
      gone = true;
      touring.current = false;
      f.stop();
      io.disconnect();
      root.removeEventListener('click', click);
      sheet?.removeEventListener('load', styled);
    };
  }, [play, yours]);

  // On a phone the tabs scroll sideways: the one on show stays in view.
  useEffect(() => {
    const row = tabs.current, tab = row?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (row && tab && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: quiet() ? 'auto' : 'smooth' });
  }, [at]);

  const story = STORIES.find((s) => s.id === at) ?? STORIES[0];
  return (
    <div className="live" ref={box} data-held={paused || undefined}>
      <div className="tabs" ref={tabs} role="group" aria-label="What Surfers can do: pick one to see it">
        {STORIES.map((s, i) => (
          <button key={s.id} type="button" aria-pressed={s.id === at} data-playing={(playing && s.id === at) || undefined} style={{ '--t': `${s.secs}s` } as CSSProperties}
            onClick={() => { still.current = false; setPaused(false); setSaid(APP_SAYS[s.id] ?? ''); yours(() => play(s.id)); }}>
            <span className="faces">{faces[i]}</span>{s.claim}
          </button>
        ))}
      </div>
      <div className="set" data-phone={phone ? '' : undefined}>
        <div className="win" ref={win} aria-hidden="true">
          <div className="cam">
            <div className="fit">
              <div className="win-app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: built('first') }} />
              <span className="lights"><i /><i /><i /></span>
            </div>
            <svg className="hand" viewBox="0 0 20 28"><path d="M2 2V21L7 16.5 10.5 25 14 23.5 10.5 15.5H17Z" /></svg>
          </div>
        </div>
        {ready && <Phone on={phone} />}
      </div>
      <div className="cap">
        <p>{story.line}</p>
        <button type="button" className="hold" aria-label={paused ? 'Play' : 'Pause'} onClick={() => { still.current = !paused; setPaused(!paused); }}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? 'M5 3.2v9.6L13 8Z' : 'M4.5 3.5h2.4v9H4.5zM9.1 3.5h2.4v9H9.1z'} /></svg>
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}
