'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES } from '@/lib/scenes';
import { Art } from './art';
import { LiveCat } from './live-cat';
import { MacApp, type Mood } from './mac/mac-app';

/** How long a finished scene stays before the next crew member takes over, and how long a click holds that off. */
const REST_MS = 6500;
const HOLD_MS = 25000;

/**
 * The hero's piece: the crew row, the app playing one crew member's real use case, and that crew member's big face,
 * which watches you and blinks. It moves on to the next crew member by itself while on screen, until you click.
 */
export function Showcase() {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const [mood, setMood] = useState<Mood>('ready');
  const held = useRef(0);
  const seen = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const scene = SCENES[at];

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  const pick = useCallback((i: number) => {
    clearTimeout(timer.current);
    held.current = Date.now();
    setAuto(false);
    setAt(i);
  }, []);

  const onDone = useCallback(() => {
    clearTimeout(timer.current);
    const next = () => {
      if (!seen.current || document.hidden || Date.now() - held.current < HOLD_MS) {
        timer.current = window.setTimeout(next, 2000);
        return;
      }
      setAuto(true);
      setAt((i) => (i + 1) % SCENES.length);
    };
    timer.current = window.setTimeout(next, REST_MS);
  }, []);

  const line = mood === 'reading' ? 'Reading your message' : mood === 'working' ? scene.working : mood === 'done' ? scene.preview : scene.job;

  return (
    <div className="show" ref={box}>
      <div className="crew" id="crew" role="group" aria-label="Pick a crew member">
        {SCENES.map((s, i) => (
          <button key={s.id} type="button" className="mate" aria-pressed={i === at} onClick={() => pick(i)}>
            <LiveCat id={s.cat} size={38} reach={1.8} />
            <span><b>{s.name}</b><small>{s.job}</small></span>
          </button>
        ))}
      </div>
      <Art motif="swell" seed={7} className="stage">
        <div className="idcard" aria-live="polite">
          <span className="big"><LiveCat key={scene.cat} id={scene.cat} reach={3.2} /></span>
          <div className="who">
            <h3>{scene.name}</h3>
            <p className={`mood ${mood}`}>{mood === 'working' || mood === 'reading' ? <i className="m-spin" /> : mood === 'done' ? <i className="ok" /> : null}<span key={line}>{line}</span></p>
          </div>
          <div className="chips">
            {SCENES.map((s, i) => (
              <button key={s.id} type="button" aria-label={s.name} aria-pressed={i === at} onClick={() => pick(i)}>
                <LiveCat id={s.cat} size={34} reach={1.4} />
              </button>
            ))}
          </div>
        </div>
        <div className="win live-win">
          <MacApp at={at} auto={auto} onPick={pick} onMood={setMood} onDone={onDone} />
        </div>
        <p className="hint"><i /><span><span className="ptr">Click</span><span className="tap">Tap</span> around: crew, Apps, the task, the answers</span></p>
      </Art>
    </div>
  );
}
