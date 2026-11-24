'use client';

import { type ReactNode, useRef } from 'react';
import { cx, useReveal } from '@/lib/use-steps';

/** A block that fades up the first time it scrolls into view. */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={cx(className, useReveal(ref))}>
      {children}
    </div>
  );
}
