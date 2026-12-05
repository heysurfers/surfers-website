'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { drawArt, type Motif } from '@/lib/art';

/**
 * A paper panel with a line engraving behind its content. The drawing is made when the panel comes near the screen
 * and again when its size changes; until then (and without JavaScript) the panel is plain paper.
 */
export function Art({ motif, seed, className, children }: { motif: Motif; seed: number; className?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current, cv = canvas.current;
    if (!el || !cv) return;
    let near = false, drawn = '', frame = 0;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const W = Math.round(el.clientWidth), H = Math.round(el.clientHeight), key = `${W}x${H}`;
        if (!near || !W || !H || key === drawn) return;
        drawn = key;
        drawArt(cv, motif, seed, W, H);
      });
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        near = true;
        draw();
      }
    }, { rootMargin: '800px 0px' });
    const ro = new ResizeObserver(draw);
    io.observe(el);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
    };
  }, [motif, seed]);

  return (
    <div ref={box} className={className ? `art ${className}` : 'art'}>
      <canvas ref={canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
