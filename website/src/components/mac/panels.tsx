'use client';

import { useState, type ReactNode } from 'react';
import { TASK_DONE, TASK_STEPS, type PanelKind } from '@/lib/scenes';
import { Icon } from './icons';

/** The side panel's top: what is open, a line under it, and a close button, as in the Mac app. */
function Head({ icon, tint, title, sub, onClose, extra }: { icon?: string; tint?: string; title: string; sub: ReactNode; onClose: () => void; extra?: ReactNode }) {
  return (
    <div className="m-ph">
      {icon && <span className="m-tile" style={{ background: tint }}>{icon}</span>}
      <div className="m-ph-t"><b>{title}</b><small>{sub}</small></div>
      {extra}
      <button type="button" className="m-ib" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
    </div>
  );
}

const JOBS: [string, string, string, string, string][] = [
  ['T', '#2F6FB0', 'Product designer', 'Tidepool · Remote · $140k–160k', 'Drafting'],
  ['C', '#7B4FE0', 'Senior product designer', 'Canva · Hybrid, Surry Hills', 'Shortlisted'],
  ['L', '#C8642B', 'Design lead', 'Longboard Labs · Hybrid', 'Shortlisted'],
  ['A', '#23866A', 'Product designer, growth', 'Airwallex · Hybrid', 'Shortlisted'],
  ['S', '#B83A5E', 'Brand and product designer', 'Saltwater Studio · Remote', 'Applied'],
];
const STATUS = ['Shortlisted', 'Drafting', 'Applied'];

function Jobs({ onClose }: { onClose: () => void }) {
  const [st, setSt] = useState(JOBS.map((j) => j[4]));
  return (
    <>
      <Head icon="💼" tint="#1F7A4D" title="Job tracker" sub="App · Keeps its data" onClose={onClose} extra={<span className="m-chip"><Icon name="pen" />Comment</span>} />
      <div className="m-pb">
        <h4 className="m-app-h">Job tracker</h4>
        <p className="m-app-s">Product design, Sydney · updated just now</p>
        <div className="m-stats">
          <div><b>11</b>Found this week</div>
          <div><b>5</b>Shortlisted</div>
          <div><b>{st.filter((s) => s !== 'Shortlisted').length}</b>In progress</div>
        </div>
        {JOBS.map(([l, c, role, where], i) => (
          <div key={role} className="m-row" style={{ animationDelay: `${i * 70}ms` }}>
            <span className="m-letter" style={{ background: c }}>{l}</span>
            <div className="m-row-t"><b>{role}</b><small>{where}</small></div>
            {i === 0 && <em className="m-due">Closes Fri</em>}
            <button type="button" className={`m-st ${st[i].toLowerCase()}`} title="Change status" onClick={() => setSt((s) => s.map((v, k) => (k === i ? STATUS[(STATUS.indexOf(v) + 1) % STATUS.length] : v)))}>
              {st[i]}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

const WEEKS: [string, number, number][] = [['1–7', 88, 74], ['8–14', 121, 80], ['15–21', 97, 86], ['22–28', 106, 76]];
const CATS: [string, number, string][] = [['Delivery', 236, '#2F5BFF'], ['Groceries', 142, '#23866A'], ['Cafés', 34, '#E8930C']];

function Spend({ onClose }: { onClose: () => void }) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <>
      <Head icon="📊" tint="#2F5BFF" title="Spending" sub="App · Keeps its data" onClose={onClose} />
      <div className="m-pb">
        <h4 className="m-app-h">Food, December</h4>
        <p className="m-app-s">$412 so far · November was $316</p>
        <div className="m-bars" onMouseLeave={() => setHover(null)}>
          {WEEKS.map(([wk, now, then], i) => (
            <div key={wk} className={hover === i ? 'm-bar on' : 'm-bar'} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
              <span className="tip">${now} <small>vs ${then}</small></span>
              <div className="cols">
                <i className="then" style={{ height: `${then * 0.75}px` }} />
                <i className="now" style={{ height: `${now * 0.75}px`, animationDelay: `${i * 90}ms` }} />
              </div>
              <small>{wk}</small>
            </div>
          ))}
        </div>
        <div className="m-legend"><span><i className="now" />December</span><span><i className="then" />November</span></div>
        {CATS.map(([name, v, c]) => (
          <div key={name} className="m-cat">
            <span>{name}</span>
            <div className="m-meter"><i style={{ width: `${(v / 236) * 100}%`, background: c }} /></div>
            <b>${v}</b>
          </div>
        ))}
      </div>
    </>
  );
}

const FLIGHTS: [string, string, string, string, string][] = [
  ['Qatar Airways', '01:20 → 13:35', '1 stop · Doha, 1h 55m', 'S$1,286', 'Shortest stop'],
  ['Emirates', '00:55 → 14:10', '1 stop · Dubai, 2h 40m', 'S$1,318', ''],
  ['Turkish Airlines', '23:35 → 14:50', '1 stop · Istanbul, 3h 10m', 'S$1,362', ''],
];

function Flights({ onClose }: { onClose: () => void }) {
  const [pick, setPick] = useState(0);
  return (
    <>
      <Head icon="✈️" tint="#C2501A" title="Lisbon flights" sub="App · Keeps its data" onClose={onClose} />
      <div className="m-pb">
        <h4 className="m-app-h">Singapore → Lisbon</h4>
        <p className="m-app-s">12 to 26 March · return · economy</p>
        <span className="m-watch"><i />Watching prices, checked 4 min ago</span>
        {FLIGHTS.map(([air, times, stop, price, tag], i) => (
          <button key={air} type="button" className={pick === i ? 'm-flight on' : 'm-flight'} onClick={() => setPick(i)} style={{ animationDelay: `${i * 80}ms` }}>
            <div className="m-fl-a"><b>{air}</b><small>{times}</small><small>{stop}</small></div>
            <div className="m-fl-p"><b>{price}</b>{tag && <em>{tag}</em>}</div>
          </button>
        ))}
      </div>
    </>
  );
}

const RENEWALS: [string, string, string, string][] = [
  ['🚗', 'Car insurance', '14 Dec · $1,284 a year', 'Quotes ready'],
  ['📱', 'Phone plan', '2 Jan · $45 a month', 'Same price'],
  ['🛋️', 'Contents insurance', '19 Jan · $310 a year', 'Checking'],
];

function Renewals({ onClose }: { onClose: () => void }) {
  return (
    <>
      <Head icon="🏠" tint="#8250DF" title="Renewals" sub="App · Keeps its data" onClose={onClose} />
      <div className="m-pb">
        <h4 className="m-app-h">Coming up</h4>
        <p className="m-app-s">3 renewals in the next 45 days</p>
        {RENEWALS.map(([ic, name, when, st], i) => (
          <div key={name} className="m-row" style={{ animationDelay: `${i * 70}ms` }}>
            <span className="m-emoji">{ic}</span>
            <div className="m-row-t"><b>{name}</b><small>{when}</small></div>
            <span className={i === 0 ? 'm-st drafting' : 'm-st'}>{st}</span>
          </div>
        ))}
        <h5 className="m-sub">Car insurance, same cover</h5>
        <div className="m-quotes">
          <div><small>Now</small><b>$1,284</b></div>
          <div className="best"><small>Harbourside</small><b>$1,092</b><em>Saves $192</em></div>
          <div><small>Bluewater</small><b>$1,140</b></div>
        </div>
      </div>
    </>
  );
}

/** The Web app task, as its own pane: the list ticks off while it works, then the reply and what to do next. */
export function TaskPane({ title, done, merged, onMerge, onClose }: { title: string; done: number; merged: boolean; onMerge: () => void; onClose: () => void }) {
  const ready = done >= TASK_STEPS.length;
  return (
    <>
      <Head
        title={title}
        sub={<><i className={merged ? 'm-dot merged' : ready ? 'm-dot ready' : 'm-dot run'} />{merged ? 'Resolved' : ready ? 'Ready' : 'Working'} · Claude</>}
        onClose={onClose}
      />
      <div className="m-pb">
        <div className="m-card">
          <div className="m-card-h"><b>Fixed and left</b><small>{Math.min(done, TASK_STEPS.length)} of {TASK_STEPS.length}</small></div>
          {TASK_STEPS.map((s, i) => (
            <div key={s} className={i < done ? 'm-check on' : i === done ? 'm-check now' : 'm-check'}>
              <span>{i < done ? <Icon name="check" /> : i === done ? <i className="m-spin" /> : <i className="m-ring" />}</span>{s}
            </div>
          ))}
        </div>
        {ready && (
          <>
            <div className="m-bubble in m-pop">{TASK_DONE}</div>
            {merged ? (
              <div className="m-merged m-pop"><Icon name="merge" /><div><b>Merged into main</b><small>Squashed 3 commits · task resolved</small></div></div>
            ) : (
              <div className="m-card m-next m-pop">
                <div className="m-card-h"><b><Icon name="next" />Next</b></div>
                <button type="button" className="m-go" onClick={onMerge}><b><Icon name="merge" />Merge it</b><small>Merges the change. The task is Resolved after.</small></button>
                <div className="m-go alt"><b><Icon name="camera" />Take screenshots</b><small>Light and dark, to check it.</small></div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export function AppPanel({ kind, onClose }: { kind: Exclude<PanelKind, 'task'>; onClose: () => void }) {
  if (kind === 'jobs') return <Jobs onClose={onClose} />;
  if (kind === 'spend') return <Spend onClose={onClose} />;
  if (kind === 'flights') return <Flights onClose={onClose} />;
  return <Renewals onClose={onClose} />;
}
