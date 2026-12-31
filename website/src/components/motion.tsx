'use client';

import { useEffect } from 'react';
import { startEyes } from './eyes';

/** The cats look around, parts marked `rise` that are still further down the page come up as they are reached, and the last board starts its ride then. Without this script, or with reduced motion, everything is simply in its place. */
export function startMotion(page: HTMLElement): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const rest = startEyes(page);
  const rise = new IntersectionObserver((all) => all.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('wait');
    rise.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  page.querySelectorAll('.rise, .end .ride').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('wait');
    rise.observe(el);
  });
  return () => { rest(); rise.disconnect(); };
}

export function Motion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.page');
    return page ? startMotion(page) : undefined;
  }, []);
  return null;
}
