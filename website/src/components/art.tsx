'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { drawArt, drawRelief, type Motif, type Relief } from '@/lib/art';

/**
 * A paper panel with a line engraving behind its content: a surf motif (`motif`), or a shape from the app raised out
 * of the lines (`relief`), whose lines keep rolling gently while it is on screen (not with reduced motion). Drawn when
 * the panel comes near the screen and again when its size changes; until then, and without JavaScript, it is paper.
 */
export function Art({ motif, relief, seed = 1, className, children }: { motif?: Motif; relief?: Relief; seed?: number; className?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current, cv = canvas.current;
    if (!el || !cv) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let near = false, shown = false, drawn = '', frame = 0, loop = 0, last = 0;
    const size = () => [Math.round(el.clientWidth), Math.round(el.clientHeight)] as const;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const [W, H] = size(), key = `${W}x${H}`;
        if (!near || !W || !H || key === drawn) return;
        drawn = key;
        if (relief) drawRelief(cv, relief, W, H, performance.now() / 1000);
        else if (motif) drawArt(cv, motif, seed, W, H);
      });
    };
    // Reliefs roll at about 30 frames a second while they are on screen.
    const roll = (now: number) => {
      loop = requestAnimationFrame(roll);
      if (!shown || document.hidden || now - last < 33) return;
      last = now;
      const [W, H] = size();
      if (W && H) drawRelief(cv, relief!, W, H, now / 1000);
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) draw();
    }, { rootMargin: '600px 0px' });
    const onScreen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; });
    const ro = new ResizeObserver(draw);
    io.observe(el);
    onScreen.observe(el);
    ro.observe(el);
    if (relief && !still) loop = requestAnimationFrame(roll);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(loop);
      io.disconnect();
      onScreen.disconnect();
      ro.disconnect();
    };
  }, [motif, relief, seed]);

  return (
    <div ref={box} className={className ? `art ${className}` : 'art'}>
      <canvas ref={canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
