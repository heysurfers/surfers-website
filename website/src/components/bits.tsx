import type { ReactNode } from 'react';
import { AI_LOGOS, type AiId } from '@/lib/ai-logos';
import { CAT_CLIP, type CatId } from '@/lib/cat-art';
import { downloads } from '@/lib/site';

export { Cat } from './cat';
export type { CatId };

/**
 * Shared SVG symbols, used with <use href="#i-…">. Also the cats' head outline: Safari looks for the clip of a face
 * drawn from /cats.svg in the page, not in the sprite, so it is here as well.
 */
export function Icons() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <clipPath id="cat-clip" dangerouslySetInnerHTML={{ __html: CAT_CLIP }} />
      </defs>
      <symbol id="i-apple" viewBox="0 0 24 24">
        <path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.4-3.67zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.67 1.37-.58.67-1.09 1.76-.96 2.79 1.02.08 2.05-.52 2.69-1.27z" />
      </symbol>
      <symbol id="i-cur" viewBox="0 0 20 20">
        <path d="M4 2.5 16 10l-5.2 1.2L8.2 17z" fill="#FFFDF8" stroke="#0F1F1C" strokeWidth="1.6" strokeLinejoin="round" />
      </symbol>
      <symbol id="i-up" viewBox="0 0 16 16">
        <path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </symbol>
      <symbol id="i-chev" viewBox="0 0 12 12">
        <path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </symbol>
    </svg>
  );
}

export function AppleIcon() {
  return <svg aria-hidden="true"><use href="#i-apple" /></svg>;
}

/** An AI's logo, as the Mac app draws it. Claude keeps its colour; the rest take the text colour. */
export function AiLogo({ id }: { id: AiId }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={AI_LOGOS[id]} fill={id === 'claude' ? '#D97757' : 'currentColor'} fillRule="evenodd" />
    </svg>
  );
}

const DOWNLOAD = {
  mac: { label: 'Download for Mac', soon: 'Mac app coming soon', apple: true },
  ios: { label: 'Get the iPhone app', soon: 'iPhone app coming soon', apple: false },
};

/**
 * A download button. With its link set in `downloads` it is a real link; while the link is empty it says the app is
 * coming soon and is plain text, not a link, in the same size so nothing moves when the link arrives.
 */
export function Download({ kind, look = 'solid', short }: { kind: keyof typeof downloads; look?: 'solid' | 'ghost'; short?: boolean }) {
  const d = DOWNLOAD[kind];
  const href = downloads[kind];
  const icon: ReactNode = d.apple && !short ? <AppleIcon /> : null;
  if (href) {
    return (
      <a className={`pill ${look}${short ? ' sm' : ''}`} href={href}>
        {icon}
        {short ? 'Download' : d.label}
      </a>
    );
  }
  return (
    <span className={`pill soon${short ? ' sm' : ''}`}>
      {icon}
      {short ? 'Coming soon' : d.soon}
    </span>
  );
}

/** One thin swell line, twice the screen wide so it can roll left forever. */
function linePath(period: number, amp: number) {
  const y0 = amp + 3;
  let d = `M0 ${y0} Q${period / 4} ${y0 - amp * 2} ${period / 2} ${y0}`;
  for (let x = period / 2; x < 2880; ) {
    x += period / 2;
    d += ` T${x} ${y0}`;
  }
  return d;
}

const LINES: [string, number, number][] = [['ln1', 480, 7], ['ln2', 720, 9], ['ln3', 600, 6]];

/** The sea at the foot of the hero: the sky fades to night and three thin swell lines roll through it. */
export function Swell() {
  return (
    <div className="sea" aria-hidden="true">
      {LINES.map(([cls, period, amp]) => (
        <div key={cls} className={`ln ${cls}`}>
          <svg viewBox="0 0 2880 26" preserveAspectRatio="none">
            <path fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" d={linePath(period, amp)} />
          </svg>
        </div>
      ))}
    </div>
  );
}
