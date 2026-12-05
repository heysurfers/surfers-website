'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Art } from './art';
import { Lights } from './bits';

const STEPS = [
  { shot: 'chat', title: 'Say what you need', text: 'Write it the way you would to a friend. It asks only when it really needs you.', alt: 'A crew member\'s chat in the Surfers Mac app' },
  { shot: 'task', title: 'It works on its own', text: 'Each job runs on its own thread, with a short list of what\'s fixed and what\'s left.', alt: 'A task in the Surfers Mac app, with its list of what is fixed and left' },
  { shot: 'app', title: 'It brings back the result', text: 'A pull request to merge, a booking to approve, or an App that stays up to date.', alt: 'A Job tracker App the crew built, open in the Surfers Mac app' },
];

/** How long each step stays before the next, matching the bar under it (globals.css, .step .bar). */
const STEP_MS = 6000;

/**
 * Three steps beside the Mac app. They take turns on their own while on screen (not with reduced motion), and a tap
 * picks one.
 */
export function Steps() {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setAt((i) => (i + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(t);
  }, [at, seen]);

  return (
    <div className="steps rv" ref={box} data-run={seen ? '1' : '0'}>
      <div className="steplist">
        {STEPS.map((s, i) => (
          <button key={s.shot} type="button" className={i === at ? 'step on' : 'step'} aria-pressed={i === at} onClick={() => setAt(i)}>
            <span className="n">0{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <span className="bar" aria-hidden="true"><i key={i === at ? `on${at}` : 'off'} /></span>
          </button>
        ))}
      </div>
      <Art motif="ripples" seed={5}>
        <div className="win">
          {STEPS.map((s, i) => (
            <Image
              key={s.shot}
              className={i === at ? 'shot' : 'shot off'}
              src={`/shots/${s.shot}.webp`}
              alt={s.alt}
              width={1600}
              height={1000}
              sizes="(max-width: 900px) 100vw, 760px"
              aria-hidden={i !== at}
            />
          ))}
          <Lights />
        </div>
      </Art>
    </div>
  );
}
