import type { ReactNode } from 'react';
import { downloads, site } from '@/lib/site';
import { Cat, Download, Waves } from './bits';
import { Hidden } from './reveal';

type TaskId = 'a' | 'b' | 'c';

/**
 * The three tasks. The demo is drawn complete from the first paint; only their statuses move, in CSS (the t-a, t-b and
 * t-c keyframes in globals.css). Each status is a layer: lw Working, ln Needs you, lr Ready. With reduced motion the
 * Ready layers show.
 */
const TASKS: { id: TaskId; ai: string; title: string; working: string; ready: string }[] = [
  { id: 'a', ai: 'Claude', title: 'Search spots by name', working: 'Adding a search box to the spot list.', ready: 'All 18 tests pass. Ready to merge.' },
  { id: 'b', ai: 'ChatGPT', title: "Fall back to yesterday's tide", working: 'Reading the tide feed.', ready: 'Done. Tests pass.' },
  { id: 'c', ai: 'Antigravity', title: 'Wind badge on the spot cards', working: 'Drawing the badge.', ready: 'Mock is ready to look at.' },
];

function Layers({ lw, ln, lr }: { lw: ReactNode; ln?: ReactNode; lr: ReactNode }) {
  return (
    <span className="st">
      <span className="lw">{lw}</span>
      {ln && <span className="ln">{ln}</span>}
      <span className="lr">{lr}</span>
    </span>
  );
}

function Chip({ needs }: { needs?: boolean }) {
  return (
    <span className="chip">
      <Layers lw={<><i />Working</>} ln={needs && <><i />Needs you</>} lr={<><i />Ready</>} />
    </span>
  );
}

function Dot({ needs }: { needs?: boolean }) {
  return <span className="sdot"><Layers lw={<i />} ln={needs && <i />} lr={<i />} /></span>;
}

const SPOKEN =
  'A Surfers window. You ask for three changes to a surf report app. Your crew member replies that it started three tasks, ' +
  'and each task moves from Working to Ready; one stops to ask you whether to show wind as an arrow, in km/h, or both.';

export function Hero() {
  return (
    <header className="hero" id="top" data-watch>
      <div className="wrap hero-in">
        <span className="avail"><i />For Mac and iPhone</span>
        <h1>
          One chat.<br />
          <em>Many tasks <br className="mb" />at once.</em>
        </h1>
        <p className="lede">Tell your crew member what you need. It starts a task for each job and comes back when it needs you.</p>
        <div className="ctas">
          {/* While the Mac link is empty, the line below says the app is coming, so the button would only repeat it. */}
          {(downloads.mac || !site.heroNote) && <Download kind="mac" />}
          <a className="pill soft" href="#demo" data-replay>Watch it work</a>
        </div>
        {site.heroNote && <p className="hero-note">{site.heroNote}</p>}
      </div>
      <div className="stage">
        <div className="sun" aria-hidden="true" />
        <Waves />
        <div className="wrap">
          <div className="ui u-app" id="demo" role="img" aria-label={SPOKEN}>
            <Hidden>
            <div className="u-side">
              <small>Crew</small>
              <div className="u-row"><Cat id="maine-coon" size={30} /><div>Home care<small>AC filter due in 4 days</small></div></div>
              <div className="u-row"><Cat id="silver-tabby" size={30} /><div>Job hunt<small>2 new jobs in Job tracker</small></div></div>
              <div className="u-row on"><Cat id="orange-tabby" size={30} /><div>Surf report<small>3 tasks</small></div></div>
              {TASKS.map((t) => (
                <div key={t.id} className={`u-sub t-${t.id}`}>
                  <span>{t.title}</span><Dot needs={t.id === 'c'} />
                </div>
              ))}
              <div className="u-row"><Cat id="calico" size={30} /><div>Brand refresh<small>Hero v3 ready to pin</small></div></div>
            </div>
            <div className="u-main">
              <div className="u-title"><span><Cat id="orange-tabby" size={24} />Surf report</span></div>
              <div className="u-chat">
                <div className="u-me">
                  Add search by spot name, fall back to yesterday&apos;s tide when the feed is down, and add a wind badge to the spot cards.
                </div>
                <div className="u-bot">On it. I&apos;ve started three tasks.</div>
                {TASKS.map((t) => (
                  <div key={t.id} className={`task t-${t.id}`}>
                    <div className="task-hd"><b>Task</b>{t.ai}<Chip needs={t.id === 'c'} /></div>
                    <div className="task-bd">
                      <b>{t.title}</b>
                      <Layers
                        lw={<span className="tx">{t.working}</span>}
                        ln={
                          t.id === 'c' && (
                            <>
                              <span className="tx">Show wind as an arrow, in km/h, or both?</span>
                              <span className="opts">
                                <span className="wbtn">Arrow only</span><span className="wbtn">km/h only</span><span className="wbtn pick">Both</span>
                              </span>
                            </>
                          )
                        }
                        lr={<span className="tx">{t.ready}</span>}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="u-box">Message Surf report<i>↑</i></div>
            </div>
            </Hidden>
          </div>
        </div>
      </div>
    </header>
  );
}
