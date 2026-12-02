import type { CSSProperties } from 'react';
import type { AiId } from '@/lib/ai-logos';
import { APP_CAT } from '@/lib/cat-art';
import { AiLogo, Cat, Download } from './bits';
import { Hidden, Reveal } from './reveal';

const vars = (v: Record<string, string>) => v as CSSProperties;

/** The apps Surfers stands in for: name, personal or work, where it floats on wide screens and on phones (x%, y%). */
const TILES: [string, boolean, number, number, number, number][] = [
  ['Code editor', false, 12, 14, 22, 8],
  ['Budget sheet', true, 37, 5, 74, 6],
  ['Design tool', false, 64, 9, 20, 24],
  ['To-do list', true, 88, 18, 78, 22],
  ['Pull requests', false, 9, 66, 24, 74],
  ['Job boards', true, 30, 86, 76, 72],
  ['Bug tracker', false, 69, 88, 26, 90],
  ['Travel tabs', true, 91, 70, 72, 88],
];

/** Eight separate apps fold into the Surfers icon, then "All in one." lands. The page script plays it on a loop (.go). */
export function AllInOne() {
  return (
    <section className="one" data-watch>
      <div className="wrap">
        <Reveal><h2>Your job and your life.<br /><em>One crew for both.</em></h2></Reveal>
        <Reveal><p className="lede">No more one app for code, another for money and another for chores.</p></Reveal>
        <div className="merge" data-go="loop" role="img" aria-label="Eight separate apps, for work and for you, fold into Surfers: all in one.">
          <Hidden>
            {TILES.map(([name, personal, x, y, xm, ym], i) => (
              <span
                key={name}
                className={personal ? 'tile p' : 'tile'}
                style={vars({ '--x': `${x}%`, '--y': `${y}%`, '--xm': `${xm}%`, '--ym': `${ym}%`, '--dl': `${i * 90}ms`, '--fd': `${-i * 0.7}s` })}
              >
                {name}
              </span>
            ))}
            <div className="ring" /><div className="ring r2" />
            <div className="hub"><div className="hub-face"><Cat id={APP_CAT} size={66} /></div></div>
            <div className="count">8 apps. 2 lives.</div>
            <div className="punch">All in one.</div>
          </Hidden>
        </div>
      </div>
    </section>
  );
}

/** The AIs you can bring, and where each logo flies in from (x, y, turn). Usage shows for the plans the app reads limits of. */
const AIS: { id: AiId; name: string; maker: string; used?: string; from: [string, string, string] }[] = [
  { id: 'claude', name: 'Claude', maker: 'Anthropic', used: '38%', from: ['-54vw', '-120px', '-24deg'] },
  { id: 'chatgpt', name: 'ChatGPT', maker: 'OpenAI', used: '61%', from: ['54vw', '-40px', '20deg'] },
  { id: 'grok', name: 'Grok', maker: 'xAI', from: ['-54vw', '40px', '16deg'] },
  { id: 'antigravity', name: 'Antigravity', maker: 'Google', from: ['54vw', '110px', '-18deg'] },
];

/** The AI plans you already pay for slide into one card. The page script starts it when the card scrolls in (.go). */
export function Subscriptions() {
  return (
    <section className="subs" data-watch>
      <div className="wrap">
        <Reveal><h2>All your subscriptions.<br /><em>In one place.</em></h2></Reveal>
        <Reveal><p className="lede">Bring the AI plans you already pay for. Pick the best one for each task, and see every limit in one spot.</p></Reveal>
        <div className="dock" data-go="once">
          <div className="ui" role="img" aria-label={`Your AIs in Surfers: ${AIS.map((a) => a.name).join(', ')}, all connected.`}>
            <Hidden>
              <div className="dock-hd">Your AIs<span>{AIS.length} connected</span></div>
              {AIS.map((a, i) => (
                <div key={a.id} className="ai" style={vars({ '--i': `${i}`, '--fx': a.from[0], '--fy': a.from[1], '--fr': a.from[2] })}>
                  <span className="lg"><AiLogo id={a.id} /></span>
                  <div className="nm"><b>{a.name}</b><small>{a.maker}</small></div>
                  {a.used && <span className="use"><i style={vars({ '--u': a.used })} />{a.used} of this week</span>}
                  <span className="ok">Connected</span>
                </div>
              ))}
            </Hidden>
          </div>
          <p className="dock-ft">Claude on one task, ChatGPT on the next.</p>
        </div>
      </div>
    </section>
  );
}

const JOBS = [
  ['Product designer', 'Tidepool · Remote'],
  ['Brand designer', 'Saltwater Studio · Sydney'],
  ['Design lead', 'Longboard Labs · Hybrid'],
];

/** Four things the crew really does, each with a small piece of the app moving in CSS. */
export function Features() {
  return (
    <section className="more" id="more" data-watch>
      <div className="wrap">
        <Reveal><h2>They don&apos;t just answer.<br /><em>They do it.</em></h2></Reveal>
        <div className="grid">
          <Reveal className="fc">
            <div><h3>Uses a real browser</h3><p>Job boards, forms, sites that need clicking through. Watch it live or take over.</p></div>
            <div className="ui" role="img" aria-label="A crew member saves three jobs in its own browser while you watch.">
              <Hidden>
                <div className="br-bar"><i /><i /><i /><span>Design jobs, posted this week</span></div>
                {JOBS.map(([role, where]) => (
                  <div key={role} className="job"><div>{role}<small>{where}</small></div><em>✓ Saved</em></div>
                ))}
                <svg className="cur"><use href="#i-cur" /></svg>
                <div className="takeb">Job hunt is using its computer<span>Take control</span></div>
              </Hidden>
            </div>
          </Reveal>
          <Reveal className="fc">
            <div><h3>Answers from your iPhone</h3><p>A nudge when something is ready or needs you. Act from the lock screen.</p></div>
            <div className="lock" role="img" aria-label="On the lock screen a task says its tests pass, and you merge it.">
              <Hidden>
                <time>9:41</time>
                <div className="ntf">
                  <Cat id="orange-tabby" size={34} /><b>Fix login on Safari</b><span>Ready. All 18 tests pass.</span>
                  <div className="acts"><i>Review</i><i className="go"><b>Merge</b><b>Merged ✓</b></i></div>
                </div>
              </Hidden>
            </div>
          </Reveal>
          <Reveal className="fc">
            <div><h3>Builds you Apps</h3><p>Ask it to track jobs, flats or spending. You get a page that keeps its data and stays up to date.</p></div>
            <div className="ui" role="img" aria-label="A crew member's job tracker marks a job Applied.">
              <Hidden>
                <div className="rr"><div>Product designer<small>Tidepool · Remote</small></div><div className="st mv"><span>Sourced</span><span>Applied</span></div></div>
                <div className="rr"><div>Brand designer<small>Saltwater Studio · Sydney</small></div><div className="st"><span>Sourced</span></div></div>
                <div className="rr"><div>Design lead<small>Longboard Labs · Hybrid</small></div><div className="st"><span className="done">Applied</span></div></div>
              </Hidden>
            </div>
          </Reveal>
          <Reveal className="fc">
            <div><h3>Tell it once</h3><p>Preferences, appliances, how you like things done. Saved on your Mac for every crew member.</p></div>
            <div className="ui mem" role="img" aria-label="You say you only fly out of Changi. Two months later the crew member looks for Lisbon flights from Changi.">
              <Hidden>
                <span className="mem-b">We only fly out of Changi.</span>
                <div className="saved"><b>Saved to memory</b><span>Flights leave from Changi.</span></div>
                <span className="day">2 months later</span>
                <div>Three Lisbon flights from Changi, cheapest first.</div>
              </Hidden>
            </div>
          </Reveal>
        </div>
        <Reveal className="trust">
          <span>Stays on your Mac</span>
          <span>Runs on the AI plan you already pay for</span>
          <span>Encrypted between Mac and iPhone</span>
        </Reveal>
      </div>
    </section>
  );
}

export function Finale() {
  return (
    <section className="fin" id="get">
      <div className="wrap">
        <h2>Paddle out.</h2>
        <p className="lede">Get Surfers on your Mac, then pair your iPhone.</p>
        <div className="ctas">
          <Download kind="mac" />
          <Download kind="ios" look="ghost" />
        </div>
      </div>
      <div className="fin-art" aria-hidden="true"><div className="disc" /><div className="word">Surfers</div></div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <span>Surfers</span>
        <span>© 2026</span>
      </div>
    </footer>
  );
}
