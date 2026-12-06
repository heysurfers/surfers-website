'use client';

import { useEffect, useRef, useState } from 'react';
import { LiveCat } from './live-cat';
import { Icon } from './mac/icons';

/**
 * Where crew browse, as the app offers it: My browser (your own Chrome, Brave, Edge or another Chromium browser,
 * opened with its own Surfers profile; Ego Lite with Ego's own tools, in Task Spaces) or a sandbox computer (a Linux
 * desktop with Chromium in Docker, on your Mac or your own server). See the app's mac-browser.ts, ego-tools.ts and
 * sandboxes.ts.
 */
const WHERE = [
  { id: 'ego', name: 'Ego Lite', dot: '#16181B', note: 'In its own Task Spaces, with Ego’s own tools' },
  { id: 'chrome', name: 'Chrome', dot: '#1A73E8', note: 'Your Chrome, with a separate Surfers profile' },
  { id: 'brave', name: 'Brave', dot: '#FB542B', note: 'Your Brave, with a separate Surfers profile' },
  { id: 'edge', name: 'Edge', dot: '#0F7BD6', note: 'Your Edge, with a separate Surfers profile' },
  { id: 'sandbox', name: 'Sandbox', dot: '#23866A', note: 'A Linux desktop with Chromium, on your Mac or your server' },
] as const;
type Where = (typeof WHERE)[number]['id'];

const URL_TEXT = 'jobs.tidepool.co/product-designer';
const FIELDS: [string, string][] = [['Full name', 'Sam Lee'], ['Email', 'sam@samlee.design'], ['Portfolio', 'samlee.design/work']];
const LOOP_MS = 15000;

/** Where the pointer is at progress p: from one spot to the next, eased. */
const PATH: [number, number, number][] = [
  [0, 58, 72], [0.08, 76, 14], [0.12, 76, 14], [0.22, 52, 52], [0.3, 88, 34], [0.38, 88, 34],
  [0.44, 40, 27], [0.52, 40, 46], [0.6, 40, 64], [0.66, 16, 80], [0.74, 86, 80], [1, 86, 80],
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
 * A crew member using a real browser: it asks before a new site, opens the job, fills in the form, attaches the CV
 * and stops to ask you before it submits. Pick the browser (or a sandbox) and the window follows; Take control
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
  const clicking = [0.09, 0.36, 0.42, 0.5, 0.58, 0.64].some((t) => p > t && p < t + 0.015);
  const who = sandbox ? 'Linux 1' : `your ${w.name}`;

  return (
    <div className="brw" ref={box}>
      <div className="brw-pick" role="radiogroup" aria-label="Where crew browse">
        {WHERE.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={where === x.id} onClick={() => setWhere(x.id)}>
            <i style={{ background: x.dot }} />{x.name}
          </button>
        ))}
        <span className="brw-more">or another Chromium browser</span>
      </div>
      <p className="brw-note" key={w.id}>{w.note}</p>

      <div className={`brw-win ${where}${mine ? ' mine' : ''}`}>
        <div className="brw-chrome">
          <span className="m-lights"><i /><i /><i /></span>
          <div className="brw-tabs">
            {where === 'ego' && <span className="brw-space"><LiveCat id="siamese" size={16} reach={1} />Job hunt: Apply to Tidepool</span>}
            <span className="brw-tab"><i style={{ background: w.dot }} />{page === 'blank' ? 'New tab' : page === 'list' ? 'Product designer · Tidepool' : 'Apply · Tidepool'}</span>
          </div>
          {sandbox && <span className="brw-sbx">Chromium · Linux 1</span>}
        </div>
        <div className="brw-bar">
          <span className="brw-nav">‹ ›</span>
          <div className="brw-url">{url ? <><span className="lock">🔒</span>{url}{p < 0.2 && <i className="m-caret" />}</> : <span className="ph">Search or type an address</span>}</div>
        </div>
        <div className="brw-page">
          {page === 'blank' && <div className="brw-blank"><LiveCat id="siamese" size={44} reach={2} /></div>}
          {page === 'list' && (
            <div className="brw-site in">
              <div className="brw-brand">◐ Tidepool <small>Careers</small></div>
              <h5>Open roles</h5>
              {[['Product designer', 'Remote · $140k–160k'], ['Design engineer', 'Sydney'], ['Brand designer', 'Remote']].map(([r, d], i) => (
                <div key={r} className={i === 0 && p > 0.33 ? 'brw-job hot' : 'brw-job'}><b>{r}</b><small>{d}</small><span>Apply</span></div>
              ))}
            </div>
          )}
          {page === 'form' && (
            <div className="brw-site in">
              <div className="brw-brand">◐ Tidepool <small>Product designer</small></div>
              {FIELDS.map(([l, v], i) => {
                const a = 0.42 + i * 0.08;
                return (
                  <label key={l} className={p > a && p < a + 0.08 ? 'brw-f on' : 'brw-f'}>
                    <small>{l}</small>
                    <span>{part(v, p, a, a + 0.06)}{p > a && p < a + 0.07 && <i className="m-caret" />}</span>
                  </label>
                );
              })}
              <div className="brw-row">
                <span className={p > 0.65 ? 'brw-cv in' : 'brw-cv'}><Icon name="folder" />Sam-Lee-CV.pdf</span>
                <span className={p > 0.74 ? 'brw-submit wait' : 'brw-submit'}>Submit application</span>
              </div>
            </div>
          )}
          {asking && (
            <div className="brw-ask">
              <LiveCat id="siamese" size={30} reach={1.4} />
              <div><b>Job hunt wants to open jobs.tidepool.co</b><small>It asks before each new site.</small></div>
              <span className={p > 0.08 ? 'go press' : 'go'}>Allow</span>
            </div>
          )}
          {p > 0.76 && (
            <div className="brw-q">
              <LiveCat id="siamese" size={30} reach={1.4} />
              <div><b>Job hunt</b><span>Form’s filled in. One question before I submit: is your notice period still 4 weeks?</span></div>
            </div>
          )}
          {!mine && (
            <svg className={clicking ? 'brw-cur click' : 'brw-cur'} style={{ left: `${cx}%`, top: `${cy}%` }} viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 2.5 16 10l-5.2 1.2L8.2 17z" fill="#FFFDF8" stroke="#141518" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <div className="brw-status">
          <span className="brw-live"><i />{mine ? 'You have control' : `Job hunt is using ${who}`}</span>
          <button type="button" onClick={() => setMine(!mine)}>{mine ? 'Hand back' : 'Take control'}</button>
        </div>
      </div>
    </div>
  );
}
