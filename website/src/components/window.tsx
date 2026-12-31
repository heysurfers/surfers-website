'use client';

import { useEffect, useRef } from 'react';
import { APP_WINDOW_V } from '@/lib/app-crew';
import { open, quiet } from '@/lib/film';

type Piece = `said-${string}` | `made-${string}` | 'limits';

/** The app's page: its styles, then what it shows. Hidden until the styles are in (scripts/app/window.css shows it). */
const shell = (inside: string, frame: string) =>
  `<template shadowrootmode="open"><style>.${frame}{visibility:hidden}</style><link rel="stylesheet" href="/app/window.css?v=${APP_WINDOW_V}"><div class="${frame}">${inside}</div></template>`;

/**
 * Markup copied from the app, only while the page is being built. In the browser it is already in the HTML, so it stays
 * out of the script: React leaves the inside of these elements alone.
 */
export function built(what: 'plan' | Piece): string {
  if (typeof window !== 'undefined') return '';
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const html = require('@/lib/app-window.json') as Record<string, string>;
  return what === 'plan' ? shell(`<div class="app side-closed" style="${html.style}" data-play="typing">${html.plan}</div>`, 'frame') : shell(html[what], 'bit');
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
