'use client';

import { useRef } from 'react';
import { downloadHref } from '@/lib/site';
import { cx, shown, useSteps } from '@/lib/use-steps';
import { AppleIcon, Face, Waves } from './bits';

type Status = '' | 'working' | 'needs' | 'ready';
type TaskId = 'a' | 'b' | 'c';

const WORDS: Record<Status, string> = { '': '', working: 'Working', needs: 'Needs you', ready: 'Ready' };

/** How each task's status moves, as [step, status]. */
const MOVES: Record<TaskId, [number, Status][]> = {
  a: [[3, 'working'], [7, 'ready']],
  b: [[4, 'working'], [12, 'ready']],
  c: [[5, 'working'], [8, 'needs'], [10, 'working'], [13, 'ready']],
};

const TASKS: { id: TaskId; from: number; ai: string; title: string }[] = [
  { id: 'a', from: 3, ai: 'Claude', title: 'Search spots by name' },
  { id: 'b', from: 4, ai: 'ChatGPT', title: "Fall back to yesterday's tide" },
  { id: 'c', from: 5, ai: 'Antigravity', title: 'Wind badge on the spot cards' },
];

function statusAt(id: TaskId, step: number) {
  let st: Status = '';
  for (const [n, s] of MOVES[id]) if (step >= n) st = s;
  return st;
}

export function Hero() {
  const demoRef = useRef<HTMLDivElement>(null);
  const { step, replay, still } = useSteps(demoRef, 16, 950);

  const watch = () => {
    demoRef.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    replay();
  };

  return (
    <header className="hero" id="top" data-watch>
      <div className="wrap hero-in">
        <span className="avail"><i />For Mac and iPhone</span>
        <h1>
          One chat.<br />
          <em>Many tasks <br className="mb" />at once.</em>
        </h1>
        <p className="lede">Tell your bot what you need. It starts a task for each job and comes back when it needs you.</p>
        <div className="ctas">
          <a className="pill ink" href={downloadHref('mac')}><AppleIcon />Download for Mac</a>
          <button className="pill soft" type="button" onClick={watch}>Watch it work</button>
        </div>
      </div>
      <div className="stage">
        <div className="sun" aria-hidden="true" />
        <Waves />
        <div className="wrap">
          <div className="ui u-app" ref={demoRef}>
            <div className="u-side" aria-hidden="true">
              <small>Bots</small>
              <div className="u-row"><Face name="seal" size={30} /><div>Home care<small>AC filter due in 4 days</small></div></div>
              <div className="u-row"><Face name="seagull" size={30} /><div>Job hunt<small>6 new roles saved to Jobs</small></div></div>
              <small>Projects</small>
              <div className="u-row on"><Face name="orange-bird" size={30} /><div>Surf report<small>3 tasks</small></div></div>
              {TASKS.map((t) => (
                <div key={t.id} className={cx('u-sub msg', shown(step, t.from))} data-st={statusAt(t.id, step)}>
                  <span>{t.title}</span><i className="sdot" />
                </div>
              ))}
              <div className="u-row"><Face name="parrot" size={30} /><div>Brand refresh<small>Hero v3 ready to pin</small></div></div>
            </div>
            <div className="u-main">
              <div className="u-title"><span><Face name="orange-bird" size={24} />Surf report</span></div>
              <div className="u-chat flow">
                <div className={cx('msg u-me', shown(step, 1))}>
                  Add search by spot name, fall back to yesterday&apos;s tide when the feed is down, and add a wind badge to the spot cards.
                </div>
                <div className={cx('msg u-bot', shown(step, 2))}>On it. I&apos;ve started three tasks.</div>
                {TASKS.map((t) => (
                  <TaskCard key={t.id} task={t} step={step} />
                ))}
              </div>
              <div className="u-box" aria-hidden="true">Message Surf report<i>↑</i></div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function TaskCard({ task, step }: { task: (typeof TASKS)[number]; step: number }) {
  const st = statusAt(task.id, step);
  return (
    <div className={cx('msg task', shown(step, task.from), task.id === 'c' && step === 9 && 'picked')} data-st={st}>
      <div className="task-hd" data-st={st}>
        <b>Task</b>{task.ai}<span className="chip"><i /><span>{WORDS[st]}</span></span>
      </div>
      <div className="task-bd">
        <b>{task.title}</b>
        {task.id === 'a' && <p className="when-ready">All 18 tests pass. Ready to merge.</p>}
        {task.id === 'b' && <p className="when-ready">Done. Tests pass.</p>}
        {task.id === 'c' && (
          <>
            <div className="when-needs">
              <p>Show wind as an arrow, in km/h, or both?</p>
              <div className="opts">
                <span className="wbtn">Arrow only</span><span className="wbtn">km/h only</span><span className="wbtn pick">Both</span>
              </div>
            </div>
            <p className="when-ready">Mock is ready to look at.</p>
          </>
        )}
      </div>
    </div>
  );
}
