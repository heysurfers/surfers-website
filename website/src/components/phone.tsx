'use client';

import { useEffect, useRef, useState } from 'react';
import type { CatId } from '@/lib/cat-art';
import { LiveCat } from './live-cat';

type Note = { cat: CatId; who: string; text: string; acts: [string, string][] };

/** What lands on the lock screen, in order, and what each button does. Answers go back to the crew member. */
const NOTES: Note[] = [
  { cat: 'british-shorthair', who: 'Web app', text: 'Ready: login works on Safari. All 18 tests pass.', acts: [['Review', 'Opened on your Mac'], ['Merge', 'Merged into main ✓']] },
  { cat: 'siamese', who: 'Movie night', text: 'Doomsday opening night tickets just opened. Row G at 7:30 pm is free. Book 2 seats?', acts: [['Later', 'Okay, still watching row G'], ['Book it', 'Booked ✓ Row G, seats 12 and 13']] },
  { cat: 'orange-tabby', who: 'Lisbon trip', text: 'Price drop: Qatar Airways is now S$1,214. Want me to hold it?', acts: [['Not yet', 'Okay, still watching'], ['Hold it', 'Held until 6 pm ✓']] },
];

/**
 * The iPhone app: crew members land on the lock screen when something is ready or needs you, and you answer right
 * there. They arrive one by one when the phone scrolls in; every button works.
 */
export function Phone() {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState<Record<number, string>>({});
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let t = 0;
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (!e.isIntersecting) return;
      let n = 0;
      const more = () => {
        n += 1;
        setCount((c) => Math.max(c, n));
        if (n < NOTES.length) t = window.setTimeout(more, 1600);
      };
      t = window.setTimeout(more, 500);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);

  return (
    <div className="iphone" ref={box}>
      <div className="scr">
        <div className="isl" />
        <div className="date">Friday 5 December</div>
        <time>9:41</time>
        <div className="ntfs">
          {NOTES.slice(0, count).reverse().map((n) => {
            const i = NOTES.indexOf(n);
            return (
              <div key={n.who} className={done[i] ? 'ntf done' : 'ntf'}>
                <LiveCat id={n.cat} size={36} reach={1.6} />
                <b>{n.who} <small>{done[i] ? 'just now' : 'now'}</small></b>
                <span>{done[i] ?? n.text}</span>
                {!done[i] && (
                  <div className="acts">
                    {n.acts.map(([label, after], k) => (
                      <button key={label} type="button" className={k === 1 ? 'go' : ''} onClick={() => setDone((d) => ({ ...d, [i]: after }))}>{label}</button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {count > 0 && Object.keys(done).length === NOTES.length && (
          <button type="button" className="again" onClick={() => { setDone({}); setCount(0); window.setTimeout(() => setCount(1), 300); window.setTimeout(() => setCount(2), 1500); window.setTimeout(() => setCount(3), 2700); }}>Play again</button>
        )}
      </div>
    </div>
  );
}
