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

const SESSIONS: [string, string, string][] = [
  ['7:30 pm', 'Harbour Cinemas · IMAX', 'Row G free'],
  ['9:45 pm', 'Harbour Cinemas · IMAX', 'Row F free'],
  ['8:15 pm', 'Bayside · IMAX', 'Row H free'],
];
/** The 7:30 pm hall: rows D to J, 16 seats each; taken seats are fixed so it looks the same every time. */
const ROWS = ['D', 'E', 'F', 'G', 'H', 'I', 'J'];
const TAKEN = new Set(['D3', 'D4', 'D9', 'D10', 'D11', 'E5', 'E6', 'E7', 'E8', 'E12', 'F1', 'F2', 'F8', 'F9', 'F10', 'F11', 'F14', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10', 'G11', 'G16', 'H6', 'H7', 'H12', 'H13', 'I1', 'I2', 'I3', 'I14', 'I15', 'J7', 'J8', 'J9']);

function Tickets({ onClose }: { onClose: () => void }) {
  const [session, setSession] = useState(0);
  const [mine, setMine] = useState<string[]>(['G12', 'G13']);
  const toggle = (id: string) => setMine((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id].slice(-4)));
  return (
    <>
      <Head icon="🎬" tint="#B83A3A" title="Movie tickets" sub="App · Keeps its data" onClose={onClose} extra={<span className="m-chip"><Icon name="pen" />Comment</span>} />
      <div className="m-pb">
        <h4 className="m-app-h">Avengers: Doomsday</h4>
        <p className="m-app-s">Opening night · Thursday · IMAX · 2 seats</p>
        <span className="m-watch"><i />Tickets on sale now</span>
        <div className="m-sess">
          {SESSIONS.map(([t, where, free], i) => (
            <button key={t + where} type="button" className={i === session ? 'on' : ''} onClick={() => setSession(i)}>
              <b>{t}</b><small>{where}</small><em>{free}</em>
            </button>
          ))}
        </div>
        <div className="m-hall">
          <div className="m-screen">Screen</div>
          {ROWS.map((r) => (
            <div key={r} className="m-seats">
              <small>{r}</small>
              {Array.from({ length: 16 }, (_, k) => {
                const id = `${r}${k + 1}`;
                const taken = session === 0 ? TAKEN.has(id) : TAKEN.has(`${ROWS[(ROWS.indexOf(r) + session) % ROWS.length]}${k + 1}`);
                return (
                  <button key={id} type="button" disabled={taken} title={id} aria-label={`Seat ${id}`} className={taken ? 'x' : mine.includes(id) ? 'on' : ''} onClick={() => toggle(id)} />
                );
              })}
            </div>
          ))}
        </div>
        <div className="m-pick-ft"><span>{mine.length ? `Row ${[...new Set(mine.map((m) => m[0]))].join(', ')} · seats ${mine.map((m) => m.slice(1)).join(', ')}` : 'Tap seats to pick'}</span><b>S${mine.length * 23}</b></div>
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
  if (kind === 'tickets') return <Tickets onClose={onClose} />;
  if (kind === 'spend') return <Spend onClose={onClose} />;
  if (kind === 'flights') return <Flights onClose={onClose} />;
  return <Renewals onClose={onClose} />;
}
