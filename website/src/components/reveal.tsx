import type { ReactNode } from 'react';

/**
 * A block that fades up as it scrolls into view, in CSS only (a scroll-driven animation where the browser has them).
 * It is visible without JavaScript and in browsers without scroll-driven animations.
 */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={className ? `${className} rv` : 'rv'}>{children}</div>;
}
