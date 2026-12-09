import type { ReactNode } from 'react';
import { AI_LOGOS, type AiId } from '@/lib/ai-logos';
import { CAT_CLIP, type CatId } from '@/lib/cat-art';
import { downloads, site } from '@/lib/site';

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
      <symbol id="i-windows" viewBox="0 0 24 24">
        <path fill="currentColor" d="M3 5.1 10.4 4v7.2H3V5.1zm8.3-1.2L21 2.5v8.7h-9.7V3.9zM3 12.8h7.4V20L3 18.9v-6.1zm8.3 0H21v8.7l-9.7-1.4v-7.3z" />
      </symbol>
    </svg>
  );
}

export function AppleIcon() {
  return <svg aria-hidden="true"><use href="#i-apple" /></svg>;
}

export function WindowsIcon() {
  return <svg aria-hidden="true"><use href="#i-windows" /></svg>;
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
  mac: { label: 'Download for Mac', soon: 'Mac app coming soon', icon: 'apple' },
  windows: { label: 'Download for Windows', soon: 'Windows app coming soon', icon: 'windows' },
  ios: { label: 'Get the iPhone app', soon: 'iPhone app coming soon', icon: '' },
} as const;

/**
 * A download button. With its link set in `downloads` it is a real link; while the link is empty it says the app is
 * coming soon and is plain text, not a link, in the same look and size so nothing moves when the link arrives.
 */
export function Download({ kind, look = 'solid', short }: { kind: keyof typeof downloads; look?: 'solid' | 'ghost'; short?: boolean }) {
  const d = DOWNLOAD[kind];
  const href = downloads[kind];
  const icon: ReactNode = short ? null : d.icon === 'apple' ? <AppleIcon /> : d.icon === 'windows' ? <WindowsIcon /> : null;
  if (href) {
    return (
      <a className={`pill ${look}${short ? ' sm' : ''}`} href={href}>
        {icon}
        {short ? 'Download' : d.label}
      </a>
    );
  }
  return (
    <span className={`pill ${look} soon${short ? ' sm' : ''}`} title="Not out yet">
      {icon}
      {short ? 'Coming soon' : d.soon}
    </span>
  );
}

/** The SmartScreen hint, under download buttons that include Windows, once its link is out. */
export function WindowsNote() {
  return downloads.windows ? <p className="hero-note">{site.windowsNote}</p> : null;
}

/** The three window lights, drawn on a screenshot of the Mac app (the shots are taken without the window's frame). */
export function Lights() {
  return <span className="lights" aria-hidden="true"><i /><i /><i /></span>;
}
