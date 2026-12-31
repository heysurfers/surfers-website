import { links } from '@/lib/site';

const GITHUB = 'M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z';
const STAR = 'M8 1.7l1.93 3.95 4.34.62-3.15 3.05.75 4.32L8 11.6l-3.87 2.04.75-4.32-3.15-3.05 4.34-.62Z';

/** 128, then 1.2k. */
const short = (n: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n).toLowerCase();

/** Asks for a star on GitHub, with how many there are (lib/stars.ts). There is no number until there is a first one. */
export function Star({ count }: { count: number }) {
  return (
    <a className="star" href={links.source}>
      <svg viewBox="0 -.2 16 16" aria-hidden="true"><path d={GITHUB} /></svg>
      <span className="ask">Give us a star<span className="sr-only"> on GitHub</span></span>
      <svg className="on" viewBox="0 -.33 16 16" aria-hidden="true"><path d={STAR} /></svg>
      {count > 0 && <b><span className="sr-only">Stars so far: </span>{short(count)}</b>}
    </a>
  );
}
