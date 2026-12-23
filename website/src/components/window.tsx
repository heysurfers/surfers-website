'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { APP_CREW, APP_WINDOW_V } from '@/lib/app-crew';
import { useEyes } from './use-eyes';

type Which = 'crews' | 'projects';
type Scene = { side: string; done: string; working?: string; answers: string[] };
type Play = 'first' | 'working' | 'done' | 'answer';

/** The app's page: its styles, then the window. Hidden until the styles are in (scripts/app/window.css shows it). */
const shell = (app: string, play?: Play) =>
  `<style>.frame{visibility:hidden}</style><link rel="stylesheet" href="/app/window.css?v=${APP_WINDOW_V}"><div class="frame"><div class="app" style="--side-w:302px"${play ? ` data-play="${play}"` : ''}>${app}</div></div>`;

/**
 * The window's markup, only while the page is being built. In the browser it is already in the HTML, so it stays out
 * of the script: React leaves the inside of this element alone.
 */
function built(which: Which): string {
  if (typeof window !== 'undefined') return '';
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { side, rest } = (require('@/lib/app-window.json') as Record<Which, { side: string; rest: string }>)[which];
  return `<template shadowrootmode="open">${shell(side + rest, which === 'crews' ? 'first' : undefined)}</template>`;
}

/** Turns <template shadowrootmode> into shadow roots, which innerHTML (and older browsers) leave as they are. */
function open(root: ParentNode) {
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

/** Chats open at their end, as in the app. In a narrow window a chat is longer than the window: it starts at its top until you answer. */
const toEnd = (root: ParentNode, always = false) =>
  root.querySelectorAll('.chatbody > .scroll').forEach((el) => { if (always || el.clientWidth > 500) el.scrollTop = el.scrollHeight; });

/** The Mac window's frame around the app's own markup and styles, in a shadow root so neither touches the page's. */
function Frame({ which, host }: { which: Which; host: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="win" aria-hidden="true">
      <div ref={host} className="win-app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: built(which) }} />
      <span className="lights"><i /><i /><i /></span>
    </div>
  );
}

function useWindow(host: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (el.parentElement) open(el.parentElement);
    const root = el.shadowRoot;
    if (!root) return;
    const sheet = root.querySelector('link');
    toEnd(root);
    const styled = () => toEnd(root);
    sheet?.addEventListener('load', styled);
    return () => sheet?.removeEventListener('load', styled);
  }, [host]);
}

/** A window that shows one screen. */
export function StillWindow({ which }: { which: Which }) {
  const host = useRef<HTMLDivElement>(null);
  useWindow(host);
  return <Frame which={which} host={host} />;
}

let scenes: Promise<Record<string, Scene>> | null = null;
/** The other chats. Fetched when a pointer or the keyboard first gets near the window. */
function load() {
  scenes ??= fetch(`/app/scenes.json?v=${APP_WINDOW_V}`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  scenes.catch(() => { scenes = null; });
  return scenes;
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The hero: the crew looking over the window's edge, and the app playing the chat of whoever you pick. */
export function LiveWindow({ cats }: { cats: ReactNode[] }) {
  const host = useRef<HTMLDivElement>(null);
  const perch = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<string>(APP_CREW[0].id);
  const run = useRef(0);
  const now = useRef<string>(APP_CREW[0].id);
  useWindow(host);
  useEyes(perch);

  const go = useCallback(async (to: string) => {
    const mine = ++run.current;
    const app = host.current?.shadowRoot?.querySelector<HTMLElement>('.app');
    if (!app) return;
    const all = await load().catch(() => null);
    if (!all || run.current !== mine) return;
    const put = (html: string, play: Play) => {
      app.innerHTML = html;
      app.dataset.play = play;
      open(app);
      toEnd(app, play === 'answer');
    };
    if (to.startsWith('answer')) {
      const s = all[now.current];
      const next = s?.answers[Number(to.slice(6))];
      if (next) put(s.side + next, 'answer');
      return;
    }
    const id = to === 'crews' ? APP_CREW[0].id : to;
    const s = all[id];
    if (!s) return;
    now.current = id;
    setAt(id);
    if (s.working && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      put(s.side + s.working, 'working');
      await pause(1100);
      if (run.current !== mine) return;
    }
    put(s.side + s.done, 'done');
  }, []);

  useEffect(() => {
    const root = host.current?.shadowRoot;
    if (!root) return;
    const click = (e: Event) => {
      const to = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go;
      if (to && !(to === now.current && !to.startsWith('answer'))) void go(to);
    };
    root.addEventListener('click', click);
    return () => root.removeEventListener('click', click);
  }, [go]);

  const mate = APP_CREW.find((c) => c.id === at);
  return (
    <div className="live" onPointerEnter={() => void load().catch(() => {})} onFocus={() => void load().catch(() => {})}>
      <div className="perch" ref={perch} role="group" aria-label="The crew: pick one to see its chat">
        {APP_CREW.map((c, i) => (
          <button key={c.id} type="button" aria-label={c.name} aria-pressed={c.id === at} onClick={() => void go(c.id)}>
            {cats[i]}
          </button>
        ))}
      </div>
      <Frame which="crews" host={host} />
      <p className="sr-only" aria-live="polite">{mate?.says ?? 'Projects: the coding jobs, shown further down this page.'}</p>
    </div>
  );
}
