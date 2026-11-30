import type { ReactNode } from 'react';
import { Cat } from './bits';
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

/** Two texts in one place: `was` until the change in the loop, then `now` (the was6 and now6 keyframes). */
function Swap({ was, now }: { was: ReactNode; now: ReactNode }) {
  return <span className="sw"><span>{was}</span><span>{now}</span></span>;
}

const JOBS = [
  ['Product designer', 'Tidepool · Remote'],
  ['Brand designer', 'Saltwater Studio · Sydney'],
  ['Design lead', 'Longboard Labs · Hybrid'],
];

function BrowserDemo() {
  return (
    <Reveal className="ui" role="img" label="A crew member's own browser, open on a job board, ticking three design jobs as saved while you watch. A button lets you take control.">
      <div className="tabs"><span>Details</span><span>Board</span><span>Memory</span><span className="on">Computer</span></div>
      <div className="screen">
        <div className="br-bar"><i /><i /><i /><span>Design jobs</span></div>
        <div className="br-page">
          <b>Design jobs · posted this week</b>
          {JOBS.map(([role, where]) => (
            <div key={role} className="job"><div>{role}<small>{where}</small></div><em>✓ Saved</em></div>
          ))}
        </div>
        <svg className="cur"><use href="#i-cur" /></svg>
      </div>
      <div className="pane-ctl">Job hunt is using its computer<span className="wbtn">Take control</span></div>
    </Reveal>
  );
}

const chip = (status: string, cls: string) => <span className={`chip ${cls}`}><i />{status}</span>;

/** An App in Surfers: a page the crew member made that keeps its data. It updates a row, and the counts follow. */
function AppDemo() {
  return (
    <Reveal className="ui" role="img" label="A Job tracker App inside Surfers, made by the Job hunt crew member. It keeps four jobs; the crew member marks Product designer as Applied and the counts update.">
      <div className="u-title"><span><i className="app-ic">J</i>Job tracker <small>· Job hunt&apos;s App</small></span></div>
      <div className="res">
        <div className="res-hd"><b>Jobs</b><small>4 kept · updated by <Cat id="silver-tabby" size={16} /> Job hunt</small></div>
        <div className="filters">
          <span className="on">All 4</span>
          <span>Sourced <Swap was="2" now="1" /></span>
          <span>Applied <Swap was="1" now="2" /></span>
        </div>
        <div className="rr flash">
          <div>Product designer<small>Tidepool · Remote</small></div>
          <Swap was={chip('Sourced', 'src')} now={chip('Applied', 'ok')} />
        </div>
        <div className="rr">
          <div>Brand designer<small>Saltwater Studio · Sydney</small></div>{chip('Sourced', 'src')}
        </div>
        <div className="rr">
          <div>Design lead<small>Longboard Labs · Hybrid</small></div>{chip('Applied', 'ok')}
        </div>
        <div className="rr">
          <div>UX designer<small>Kelp &amp; Co · Remote</small></div>{chip('Not for me', 'no')}
        </div>
      </div>
    </Reveal>
  );
}

function MemoryDemo() {
  return (
    <Reveal className="ui" role="img" label="In December you tell Home care your aircon is a Daikin, serviced every 3 months, and it saves that to memory. In March it says your Daikin is due a service this week and offers to book it.">
      <div className="u-title"><span><Cat id="maine-coon" size={24} />Home care</span></div>
      <div className="mem">
        <span className="day k k1">12 December</span>
        <div className="u-me k k1">Our aircon is a Daikin. Service it every 3 months.</div>
        <div className="saved-line k k2"><b>Saved to memory</b> Aircon is a Daikin, serviced every 3 months.</div>
        <span className="day k k4">12 March</span>
        <div className="u-botrow k k5">
          <Cat id="maine-coon" size={26} /><div>Your Daikin is due a service this week. Shall I book it?</div>
        </div>
      </div>
    </Reveal>
  );
}

export function Features() {
  return (
    <div className="wrap" id="more">
      <Feature
        title="Watch it use"
        accent="a real browser."
        lede="Job boards, forms, sites that need clicking through. Your crew member does those on a separate computer. Watch it live, or take control and click yourself."
      >
        <BrowserDemo />
      </Feature>
      <Feature
        flip
        title="What it finds"
        accent="lands in an App."
        lede="Ask a crew member to track jobs, flats or things to service. It builds an App inside Surfers, a page that keeps its data, and updates the rows as it goes. Ask for a change and the same App updates, data kept."
      >
        <AppDemo />
      </Feature>
      <Feature
        title="Tell it once."
        accent="It remembers."
        lede="Your preferences, your appliances, how you like things done. Saved on your Mac, and every crew member can use it."
      >
        <MemoryDemo />
      </Feature>
    </div>
  );
}
