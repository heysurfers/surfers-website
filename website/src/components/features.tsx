'use client';

import { type ReactNode, useRef } from 'react';
import { cx, shown, useReveal, useSteps } from '@/lib/use-steps';
import { Face } from './bits';
import { Reveal } from './reveal';

function Feature({ flip, title, accent, lede, children }: {
  flip?: boolean; title: string; accent: string; lede: string; children: ReactNode;
}) {
  return (
    <div className={flip ? 'feat flip' : 'feat'} data-watch>
      <Reveal>
        <h2>{title}<br /><em>{accent}</em></h2>
        <p className="lede">{lede}</p>
      </Reveal>
      {children}
    </div>
  );
}

const JOBS = [
  ['Product designer', 'Tidepool · Remote'],
  ['Brand designer', 'Saltwater Studio · Sydney'],
  ['Design lead', 'Longboard Labs · Hybrid'],
];

function BrowserDemo() {
  return (
    <Reveal className="ui">
      <div className="tabs"><span>Details</span><span>Board</span><span>Memory</span><span className="on">Computer</span></div>
      <div className="screen">
        <div className="br-bar"><i /><i /><i /><span>Design jobs</span></div>
        <div className="br-page">
          <b>Design jobs · posted this week</b>
          {JOBS.map(([role, where]) => (
            <div key={role} className="job"><div>{role}<small>{where}</small></div><em>✓ Saved</em></div>
          ))}
        </div>
        <svg className="cur" aria-hidden="true"><use href="#i-cur" /></svg>
      </div>
      <div className="pane-ctl">Job hunt is using its computer<span className="wbtn">Take control</span></div>
    </Reveal>
  );
}

function ResultsDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useSteps(ref, 10, 900);
  const reveal = useReveal(ref);
  const applied = step >= 6;
  return (
    <div className={cx('ui', reveal)} ref={ref}>
      <div className="u-title"><span><Face name="seagull" size={24} />Job hunt <small>· Results</small></span></div>
      <div className="res">
        <div className="res-hd"><b>Jobs</b><small>6 saved · 2 new</small></div>
        <div className="filters"><span className="on">All 6</span><span>New 2</span><span>Applied 1</span></div>
        <div className={cx('msg rr', shown(step, 1), applied && 'done')}>
          <i className="new" /><div>Product designer<small>Tidepool · Remote</small></div>
          <span className="chip"><i /><span>{applied ? 'Applied' : 'New'}</span></span>
        </div>
        <div className={cx('msg rr', shown(step, 2))}>
          <i className="new" /><div>Brand designer<small>Saltwater Studio · Sydney</small></div>
          <span className="chip"><i />New</span>
        </div>
        <div className="msg rr in done">
          <div>Design lead<small>Longboard Labs · Hybrid</small></div><span className="chip"><i />Applied</span>
        </div>
        <div className="msg rr in">
          <div>UX designer<small>Kelp &amp; Co · Remote</small></div>
          <span className="chip"><i style={{ background: '#9AA0A6' }} />Not for me</span>
        </div>
      </div>
    </div>
  );
}

function MemoryDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useSteps(ref, 10, 1000);
  const reveal = useReveal(ref);
  return (
    <div className={cx('ui', reveal)} ref={ref}>
      <div className="u-title"><span><Face name="seal" size={24} />Home care</span></div>
      <div className="mem">
        <span className={cx('msg day', shown(step, 1))}>12 December</span>
        <div className={cx('msg u-me', shown(step, 1))}>Our aircon is a Daikin. Service it every 3 months.</div>
        <div className={cx('msg saved-line', shown(step, 2))}><b>Saved to memory</b> Aircon is a Daikin, serviced every 3 months.</div>
        <span className={cx('msg day', shown(step, 4))}>12 March</span>
        <div className={cx('msg u-botrow', shown(step, 5))}>
          <Face name="seal" size={26} /><div>Your Daikin is due a service this week. Shall I book it?</div>
        </div>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <div className="wrap" id="more">
      <Feature
        title="Watch it use"
        accent="a real browser."
        lede="Job boards, forms, sites that need clicking through. Your bot does those on a separate computer. Watch it live, or take control and click yourself."
      >
        <BrowserDemo />
      </Feature>
      <Feature
        flip
        title="What it finds"
        accent="lands in one table."
        lede="Ask a bot to look for jobs, flats or things to service. Each find is saved to Results once, and you mark what you've dealt with."
      >
        <ResultsDemo />
      </Feature>
      <Feature
        title="Tell it once."
        accent="It remembers."
        lede="Your preferences, your appliances, how you like things done. Saved on your Mac, and every bot can use it."
      >
        <MemoryDemo />
      </Feature>
    </div>
  );
}
