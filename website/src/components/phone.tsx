'use client';

import { useRef } from 'react';
import { cx, shown, useSteps } from '@/lib/use-steps';
import { Face } from './bits';
import { Reveal } from './reveal';

function LockScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useSteps(ref, 10, 1000);
  const merged = step >= 6;
  return (
    <div className="ip-scr" ref={ref}>
      <div className="clock"><small>Tuesday 24 November</small><b>9:41</b></div>
      <div className={cx('msg ntf', shown(step, 1))}>
        <Face name="seal" size={34} /><b>Home care</b>
        <span>Needs you: the aircon filter is due in 4 days. Book a service?</span>
        <div className="ntf-acts" style={{ gridTemplateColumns: '1fr' }}><i className="go">Open</i></div>
      </div>
      <div className={cx('msg ntf', shown(step, 3), merged && 'done')}>
        <Face name="orange-bird" size={34} /><b>Search spots by name</b>
        <span>Ready: all 18 tests pass. Ready to merge.</span>
        <div className="ntf-acts"><i>Review</i><i className="go">{merged ? 'Merged ✓' : 'Merge'}</i></div>
      </div>
    </div>
  );
}

export function Phone() {
  return (
    <div className="phone-sec" id="iphone" data-watch>
      <div className="wrap ip">
        <Reveal>
          <h2>Your Mac does the work.<br /><em>Your phone keeps you posted.</em></h2>
          <p className="lede">Get a nudge when a task is ready or needs you, and answer from the lock screen.</p>
        </Reveal>
        <Reveal className="ip-frame">
          <LockScreen />
        </Reveal>
      </div>
    </div>
  );
}
