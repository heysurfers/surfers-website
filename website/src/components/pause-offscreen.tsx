'use client';

import { useEffect } from 'react';

/** Pauses the CSS animations inside each [data-watch] block while it's off screen. */
export function PauseOffscreen() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        (e.target as HTMLElement).dataset.vis = e.isIntersecting ? '1' : '0';
      }),
    );
    document.querySelectorAll('[data-watch]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
