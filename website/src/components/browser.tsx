'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { LiveCat } from './live-cat';

/**
 * Where crew browse, as the app offers it: My browser (your own Chrome, Brave, Edge or another Chromium browser,
 * opened with its own Surfers profile; Ego Lite with Ego's own tools, in Task Spaces) or a sandbox computer (a Linux
 * desktop with Chromium in Docker, on your Mac or your own server). See the app's mac-browser.ts, ego-tools.ts and
 * sandboxes.ts.
 */
const WHERE = [
  { id: 'ego', name: 'Ego Lite', logo: '/browsers/ego.svg', note: 'In its own Task Spaces, with Ego’s own tools', chip: 'Task Space · Movie night' },
  { id: 'chrome', name: 'Chrome', logo: '/browsers/chrome.svg', note: 'Your Chrome, with a separate Surfers profile', chip: 'Surfers profile' },
  { id: 'brave', name: 'Brave', logo: '/browsers/brave.svg', note: 'Your Brave, with a separate Surfers profile', chip: 'Surfers profile' },
  { id: 'edge', name: 'Edge', logo: '/browsers/edge.svg', note: 'Your Edge, with a separate Surfers profile', chip: 'Surfers profile' },
  { id: 'sandbox', name: 'Sandbox', logo: '', note: 'A Linux desktop with Chromium, on your Mac or your server', chip: 'Chromium · Linux 1' },
] as const;
type Where = (typeof WHERE)[number]['id'];

const URL_TEXT = 'tickets.harbourcinemas.com/doomsday';
const EMAIL = 'sam.lee@icloud.com';
/** The hall at 7:30 pm: rows E to H, 12 seats each; G7 and G8 are the two it picks. */
const HALL = ['E', 'F', 'G', 'H'];
const TAKEN = new Set(['E3', 'E4', 'E9', 'F1', 'F5', 'F6', 'F10', 'F11', 'G2', 'G3', 'G4', 'G10', 'H6', 'H7', 'H8', 'H12']);
const LOOP_MS = 15000;

/** A browser's own logo, or a little screen for the sandbox. */
function Logo({ src }: { src: string }) {
  if (src) return <Image className="brw-lg" src={src} alt="" width={18} height={18} unoptimized />;
  return (
    <svg className="brw-lg" viewBox="0 0 18 18" aria-hidden="true">
      <rect x="1.5" y="2.5" width="15" height="10.5" rx="2.2" fill="#23866A" />
      <path d="M5 6.2 7.2 8 5 9.8M8.8 10h3.6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M6.5 16h5" stroke="#23866A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** The cinema's favicon (or a plain globe on a new tab). */
function Fav({ blank }: { blank?: boolean }) {
  if (blank) return <svg className="brw-fav" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="#8B8D92" strokeWidth="1.3" /><path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4" fill="none" stroke="#8B8D92" strokeWidth="1.1" /></svg>;
  return <svg className="brw-fav" viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="4" fill="#B83A3A" /><path d="M4 11.5V4.5h1.8l2.2 3.4 2.2-3.4H12v7h-1.8V7.6L8 10.8 5.8 7.6v3.9z" fill="#fff" /></svg>;
}

/** Where the pointer is at progress p: from one spot to the next, eased. */
const PATH: [number, number, number][] = [
  [0, 58, 72], [0.08, 76, 14], [0.12, 76, 14], [0.22, 52, 52], [0.3, 88, 47], [0.38, 88, 47],
  [0.44, 52.5, 46.5], [0.48, 52.5, 46.5], [0.51, 57.5, 46.5], [0.54, 57.5, 46.5], [0.58, 45, 69], [0.66, 45, 69],
  [0.74, 82, 88], [1, 82, 88],
];
function cursorAt(p: number) {
  let i = 0;
  while (i < PATH.length - 2 && p > PATH[i + 1][0]) i++;
  const [t0, x0, y0] = PATH[i], [t1, x1, y1] = PATH[i + 1];
  const k = t1 === t0 ? 1 : Math.min(1, Math.max(0, (p - t0) / (t1 - t0)));
  const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e];
}
const part = (s: string, p: number, a: number, b: number) => s.slice(0, Math.round(s.length * Math.max(0, Math.min(1, (p - a) / (b - a)))));

/**
 * A crew member using a real browser: it asks before a new site, opens the cinema's page, picks the session and two
 * seats, types where the tickets go and stops to ask you before it pays. Pick the browser (or a sandbox) and the window follows; Take control
 * stops it and hands you the mouse, as in the app.
 */
export function Browser() {
  const [where, setWhere] = useState<Where>('ego');
  const [p, setP] = useState(0);
  const [mine, setMine] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const held = useRef(false);
  useEffect(() => { held.current = mine; }, [mine]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const r = requestAnimationFrame(() => setP(0.8));
      return () => { cancelAnimationFrame(r); io.disconnect(); };
    }
    let raf = 0, last = performance.now(), t = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (seen.current && !document.hidden && !held.current) {
        t = (t + dt) % LOOP_MS;
        setP(t / LOOP_MS);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const w = WHERE.find((x) => x.id === where)!;
  const sandbox = where === 'sandbox';
  const asking = p < 0.12;
  const url = asking ? '' : part(URL_TEXT, p, 0.12, 0.2);
  const page = p < 0.22 ? 'blank' : p < 0.38 ? 'list' : 'form';
  const [cx, cy] = cursorAt(p);
  const clicking = [0.09, 0.36, 0.46, 0.52, 0.58].some((t) => p > t && p < t + 0.015);
  const who = sandbox ? 'Linux 1' : `your ${w.name}`;

  return (
    <div className="brw" ref={box}>
      <div className="brw-pick" role="radiogroup" aria-label="Where crew browse">
        {WHERE.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={where === x.id} onClick={() => setWhere(x.id)}>
            <Logo src={x.logo} />{x.name}
          </button>
        ))}
        <span className="brw-more"><Image src="/browsers/chromium.svg" alt="" width={16} height={16} unoptimized />or another Chromium browser</span>
      </div>
      <p className="brw-note" key={w.id}>{w.note}</p>

      <div className={`brw-win ${where}${mine ? ' mine' : ''}`}>
        <div className="brw-chrome">
          <span className="m-lights"><i /><i /><i /></span>
          <span className="brw-tab"><Fav blank={page === 'blank'} /><span className="brw-tab-t">{page === 'blank' ? 'New tab' : page === 'list' ? 'Doomsday · Harbour Cinemas' : 'Pick seats · Harbour Cinemas'}</span></span>
          <span className="brw-who"><Logo src={sandbox ? '/browsers/chromium.svg' : w.logo} /><span className="brw-who-t">{w.chip}</span></span>
        </div>
        <div className="brw-bar">
          <span className="brw-nav">‹ ›</span>
          <div className="brw-url">{url ? <><span className="lock">🔒</span>{url}{p < 0.2 && <i className="m-caret" />}</> : <span className="ph">Search or type an address</span>}</div>
        </div>
        <div className="brw-page">
          {page === 'blank' && <div className="brw-blank"><LiveCat id="siamese" size={44} reach={2} /></div>}
          {page === 'list' && (
            <div className="brw-site in">
              <div className="brw-brand"><Fav />Harbour Cinemas <small>Avengers: Doomsday</small></div>
              <h5>Opening night · Thursday</h5>
              {[['7:00 pm', 'IMAX · Sold out', true], ['7:30 pm', 'IMAX · 38 seats left', false], ['9:45 pm', 'IMAX · 61 seats left', false]].map(([t, d, out], i) => (
                <div key={String(t)} className={(i === 1 && p > 0.33 ? 'brw-sess hot' : 'brw-sess') + (out ? ' out' : '')}><b>{t}</b><small>{d}</small><span>{out ? 'Sold out' : 'Select'}</span></div>
              ))}
            </div>
          )}
          {page === 'form' && (
            <div className="brw-site in brw-seatpg">
              <div className="brw-brand"><Fav />Harbour Cinemas <small>7:30 pm · IMAX · pick 2 seats</small></div>
              <div className="brw-scr">Screen</div>
              <div className="brw-hall">
                {HALL.map((r) => (
                  <div key={r} className="brw-hrow">
                    {Array.from({ length: 12 }, (_, k) => {
                      const id = `${r}${k + 1}`;
                      const on = (id === 'G7' && p > 0.46) || (id === 'G8' && p > 0.52);
                      return <i key={id} className={TAKEN.has(id) ? 'x' : on ? 'on' : ''} />;
                    })}
                  </div>
                ))}
              </div>
              <label className={p > 0.58 && p < 0.67 ? 'brw-f brw-mail on' : 'brw-f brw-mail'}>
                <small>Email for the tickets</small>
                <span>{part(EMAIL, p, 0.58, 0.65)}{p > 0.58 && p < 0.66 && <i className="m-caret" />}</span>
              </label>
              <div className="brw-row brw-pay">
                <span className={p > 0.52 ? 'brw-cv in' : 'brw-cv'}>Row G · 7 and 8 · S$46</span>
                <span className={p > 0.74 ? 'brw-submit wait' : 'brw-submit'}>Continue to payment</span>
              </div>
            </div>
          )}
          {asking && (
            <div className="brw-ask">
              <LiveCat id="siamese" size={30} reach={1.4} />
              <div><b>Movie night wants to open tickets.harbourcinemas.com</b><small>It asks before each new site.</small></div>
              <span className={p > 0.08 ? 'go press' : 'go'}>Allow</span>
            </div>
          )}
          {p > 0.76 && (
            <div className="brw-q">
              <LiveCat id="siamese" size={30} reach={1.4} />
              <div><b>Movie night</b><span>Two IMAX seats, row G 7 and 8, for S$46. Pay with your card ending 4242?</span></div>
            </div>
          )}
          {!mine && (
            <svg className={clicking ? 'brw-cur click' : 'brw-cur'} style={{ left: `${cx}%`, top: `${cy}%` }} viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 2.5 16 10l-5.2 1.2L8.2 17z" fill="#FFFDF8" stroke="#141518" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <div className="brw-status">
          <span className="brw-live"><i />{mine ? 'You have control' : `Movie night is using ${who}`}</span>
          <button type="button" onClick={() => setMine(!mine)}>{mine ? 'Hand back' : 'Take control'}</button>
        </div>
      </div>
    </div>
  );
}
