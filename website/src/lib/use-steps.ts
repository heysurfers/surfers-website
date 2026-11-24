'use client';

import { type RefObject, useCallback, useEffect, useState } from 'react';

/** True when the visitor asked for less motion. */
export function useReducedMotion() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return still;
}

/**
 * A small step player for the drawn demos. It counts from 0 to `total` every `ms`
 * while `ref` is on screen, then loops. With reduced motion it jumps to the last step.
 */
export function useSteps(ref: RefObject<HTMLElement | null>, total: number, ms: number) {
  const still = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          clearInterval(timer);
          timer = undefined;
          if (e.isIntersecting) timer = setInterval(() => setStep((s) => (s >= total ? 0 : s + 1)), ms);
        }),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [ref, total, ms, still]);

  const replay = useCallback(() => setStep(0), []);
  return { step: still ? total : step, replay, still };
}

/** Class for an item that shows from step `from` (and hides again at `out`). */
export function shown(step: number, from: number, out?: number) {
  return step >= from && !(out !== undefined && step >= out) ? 'in' : '';
}

export function cx(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).join(' ');
}

/** Fades an element in the first time it scrolls into view (adds the `seen` class). */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return seen ? 'rv seen' : 'rv';
}
