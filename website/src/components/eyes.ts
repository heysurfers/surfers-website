/** How far eyes travel, in the drawing's units. */
const REACH = 2.6;

/** Keeps every cat on the page alive: their eyes follow the pointer, and each blinks now and then. */
export function startEyes(page: HTMLElement): () => void {
  const cats = [...page.querySelectorAll<SVGGElement>('.eyes')].map((eyes) => ({ eyes, svg: eyes.ownerSVGElement!, seen: false, timer: 0 }));
  const io = new IntersectionObserver((all) => all.forEach((e) => {
    cats.forEach((c) => { if (c.svg === e.target) c.seen = e.isIntersecting; });
    e.target.classList.toggle('away', !e.isIntersecting);
  }));
  new Set(cats.map((c) => c.svg)).forEach((svg) => io.observe(svg));

  let frame = 0;
  const look = (e: PointerEvent) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const seen = cats.filter((c) => c.seen).map((c) => ({ ...c, at: c.eyes.getBoundingClientRect(), way: Math.sign(c.eyes.getScreenCTM()?.a || 1) }));
      seen.forEach(({ eyes, at, way }) => {
        const dx = e.clientX - (at.left + at.width / 2), dy = e.clientY - (at.top + at.height / 2);
        const d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / 260) * REACH;
        // Some cats are drawn the other way round.
        eyes.style.transform = `translate(${((dx / d) * pull * 1.25 * way).toFixed(2)}px, ${((dy / d) * pull).toFixed(2)}px)`;
      });
    });
  };
  addEventListener('pointermove', look, { passive: true });

  const next = (c: (typeof cats)[number]) => {
    c.timer = window.setTimeout(() => {
      const lids = c.eyes.firstElementChild!;
      if (c.seen && !document.hidden && !page.querySelector('[data-held]')) lids.classList.add('shut');
      c.timer = window.setTimeout(() => { lids.classList.remove('shut'); next(c); }, 130);
    }, 2200 + Math.random() * 4200);
  };
  cats.forEach(next);
  return () => {
    io.disconnect();
    removeEventListener('pointermove', look);
    cancelAnimationFrame(frame);
    cats.forEach((c) => clearTimeout(c.timer));
  };
}
