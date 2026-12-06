'use client';

import { useEffect, useMemo, useRef } from 'react';
import { CAT_ART, type CatId } from '@/lib/cat-art';

/** The two eye pills in the app's drawing (cat-svg.tsx), wrapped so they can look around and blink. */
const EYES = /(<rect x="54\.2"[^>]*><\/rect><rect x="76\.0"[^>]*><\/rect>)/;

/** Every live cat on the page, so one pointer listener moves all their eyes. */
const cats = new Set<{ el: SVGSVGElement; eyes: SVGGElement; reach: number }>();
let pointer: { x: number; y: number; at: number } | null = null;
let frame = 0;

function aim() {
  frame = 0;
  const idle = !pointer || performance.now() - pointer.at > 4000;
  cats.forEach(({ el, eyes, reach }) => {
    if (idle) return;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const dx = pointer!.x - (r.left + r.width * 0.6), dy = pointer!.y - (r.top + r.height * 0.68);
    const d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / 260);
    eyes.style.transform = `translate(${((dx / d) * pull * reach * 1.25).toFixed(2)}px, ${((dy / d) * pull * reach).toFixed(2)}px)`;
  });
}

function onPointer(e: PointerEvent) {
  pointer = { x: e.clientX, y: e.clientY, at: performance.now() };
  if (!frame) frame = requestAnimationFrame(aim);
}

/**
 * A crew member's face that is alive: it blinks now and then, sometimes twice, and its eyes follow the pointer (or
 * wander when nobody moves it). `reach` is how far the eyes travel, in the drawing's units. Drawn inline from the app's
 * own cat (cat-art.ts), so the eyes are their own shapes.
 */
export function LiveCat({ id, size, reach = 2.6, className }: { id: CatId; size?: number; reach?: number; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const html = useMemo(() => CAT_ART[id].replace(EYES, '<g class="eyes"><g class="lids">$1</g></g>'), [id]);

  useEffect(() => {
    const el = svg.current;
    const eyes = el?.querySelector<SVGGElement>('.eyes');
    const lids = el?.querySelector<SVGGElement>('.lids');
    if (!el || !eyes || !lids) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const me = { el, eyes, reach };
    cats.add(me);
    if (cats.size === 1) addEventListener('pointermove', onPointer, { passive: true });

    let t = 0;
    const blink = (twice: boolean) => {
      lids.classList.add('shut');
      t = window.setTimeout(() => {
        lids.classList.remove('shut');
        t = window.setTimeout(twice ? () => blink(false) : next, twice ? 180 : 0);
      }, 130);
    };
    const next = () => {
      t = window.setTimeout(() => {
        // Nobody is moving the pointer: look somewhere else now and then.
        if (!pointer || performance.now() - pointer.at > 4000) {
          eyes.style.transform = Math.random() < 0.35 ? '' : `translate(${((Math.random() * 2 - 1) * reach * 1.2).toFixed(2)}px, ${((Math.random() * 2 - 1) * reach * 0.7).toFixed(2)}px)`;
        }
        if (!document.hidden) blink(Math.random() < 0.22);
        else next();
      }, 1800 + Math.random() * 3800);
    };
    if (!still) next();
    return () => {
      clearTimeout(t);
      cats.delete(me);
      if (!cats.size) removeEventListener('pointermove', onPointer);
    };
  }, [id, reach]);

  return (
    <svg
      ref={svg}
      className={className ? `face live ${className}` : 'face live'}
      width={size}
      height={size}
      viewBox="16 17 86 86"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
