import { useEffect, type RefObject } from 'react';

/** How far eyes travel, in the drawing's units. */
const REACH = 2.6;

/** Keeps the cats inside `box` alive: their eyes follow the pointer, and each blinks now and then. Still with reduced motion. */
export function useEyes(box: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cats = [...el.querySelectorAll<SVGGElement>('.eyes')].map((eyes) => ({ eyes, svg: eyes.ownerSVGElement! }));
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);

    let frame = 0;
    const look = (e: PointerEvent) => {
      if (!seen || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const boxes = cats.map(({ svg }) => svg.getBoundingClientRect());
        cats.forEach(({ eyes }, i) => {
          const r = boxes[i];
          const dx = e.clientX - (r.left + r.width * 0.6), dy = e.clientY - (r.top + r.height * 0.57);
          const d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / 260) * REACH;
          eyes.style.transform = `translate(${((dx / d) * pull * 1.25).toFixed(2)}px, ${((dy / d) * pull).toFixed(2)}px)`;
        });
      });
    };
    addEventListener('pointermove', look, { passive: true });

    const timers = cats.map(() => 0);
    const next = (i: number) => {
      timers[i] = window.setTimeout(() => {
        const lids = cats[i].eyes.firstElementChild!;
        if (seen && !document.hidden) lids.classList.add('shut');
        timers[i] = window.setTimeout(() => { lids.classList.remove('shut'); next(i); }, 130);
      }, 2200 + Math.random() * 4200);
    };
    cats.forEach((_, i) => next(i));
    return () => {
      io.disconnect();
      removeEventListener('pointermove', look);
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, [box]);
}
