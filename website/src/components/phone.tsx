import { Cat } from './bits';
import { Reveal } from './reveal';

/** The lock screen. Two notifications come in and the second is merged, in CSS (k1, k3, was6 and now6 keyframes). */
function LockScreen() {
  return (
    <div className="ip-scr">
      <div className="clock"><small>Tuesday 24 November</small><b>9:41</b></div>
      <div className="ntf k k1">
        <Cat id="maine-coon" size={34} /><b>Home care</b>
        <span>Needs you: the aircon filter is due in 4 days. Book a service?</span>
        <div className="ntf-acts one"><i className="go">Open</i></div>
      </div>
      <div className="ntf k k3">
        <Cat id="orange-tabby" size={34} /><b>Search spots by name</b>
        <span className="sw"><span>Ready: all 18 tests pass.</span><span>Merged.</span></span>
        <div className="ntf-acts">
          <i>Review</i>
          <i className="go merge"><span className="sw"><span>Merge</span><span>Merged ✓</span></span></i>
        </div>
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
        <Reveal
          className="ip-frame"
          role="img"
          label="An iPhone lock screen. Home care says the aircon filter is due in 4 days and needs you. Then a task says all 18 tests pass, and you merge it from the lock screen."
        >
          <LockScreen />
        </Reveal>
      </div>
    </div>
  );
}
