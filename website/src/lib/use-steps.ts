'use client';

import { type RefObject, useEffect, useState } from 'react';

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
 * A small step player for the pin demo (the other demos are CSS). It counts from 0 to `total` every `ms` while `ref`
 * is on screen and the tab is visible, then loops. With reduced motion it jumps to the last step.
 */
export function useSteps(ref: RefObject<HTMLElement | null>, total: number, ms: number) {
  const still = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let onScreen = false;
    const sync = () => {
      clearInterval(timer);
      timer = undefined;
      if (onScreen && !document.hidden) timer = setInterval(() => setStep((s) => (s >= total ? 0 : s + 1)), ms);
    };
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      clearInterval(timer);
    };
  }, [ref, total, ms, still]);

  return { step: still ? total : step, still };
}

/** Class for an item that shows from step `from` (and hides again at `out`). */
export function shown(step: number, from: number, out?: number) {
  return step >= from && !(out !== undefined && step >= out) ? 'in' : '';
}

export function cx(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).join(' ');
}
