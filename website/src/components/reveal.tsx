import type { ReactNode } from 'react';

/** The inside of a drawn demo, hidden from screen readers (its label says it) and a plain block (display: contents here slowed the simulated first paint in Lighthouse). */
export function Hidden({ children }: { children: ReactNode }) {
  return <div className="ins" aria-hidden="true">{children}</div>;
}

/**
 * A block that fades up as it scrolls into view, in CSS only (a scroll-driven animation where the browser has them).
 * It is visible without JavaScript and before the page script runs. With `role="img"` and `label` it is one drawn demo,
 * read out as that one sentence.
 */
export function Reveal({ className, role, label, children }: { className?: string; role?: 'img'; label?: string; children: ReactNode }) {
  return (
    <div className={className ? `${className} rv` : 'rv'} role={role} aria-label={label}>
      {role ? <Hidden>{children}</Hidden> : children}
    </div>
  );
}
