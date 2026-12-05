import Image from 'next/image';
import type { ReactNode } from 'react';
import { Art } from './art';
import { Cat, Download } from './bits';
import { Logo } from './logo';
import { Brand } from './nav';
import { Reveal } from './reveal';
import { Steps } from './steps';

/** A section's title, with its second line in the serif italic, and the line beside it. */
function Head({ title, lede }: { title: ReactNode; lede: string }) {
  return (
    <Reveal className="head">
      <h2>{title}</h2>
      <p className="lede">{lede}</p>
    </Reveal>
  );
}

/** Work and personal side by side, each with a real piece of the app on its own engraving. */
export function Roles() {
  return (
    <section id="roles">
      <div className="wrap">
        <Head title={<>One crew for your job<br /><em>and your life.</em></>} lede="Give each part of your week its own teammate. Each one keeps its own chat, memory and Apps." />
        <div className="two">
          <Reveal className="role work">
            <Art motif="contour" seed={3}>
              <div className="win">
                <Image src="/shots/task-thread.webp" alt="A task thread: the login button on Safari is fixed, all 18 tests pass, ready to merge" width={858} height={1191} sizes="(max-width: 560px) 76vw, (max-width: 900px) 62vw, 360px" />
              </div>
            </Art>
            <div className="cap">
              <span className="kick"><i />Work</span>
              <h3>Hand it a bug. Get back a fix you can merge.</h3>
              <p>It works in its own copy of your repo, runs the tests and opens the pull request. You review and merge, from your Mac or your phone.</p>
            </div>
          </Reveal>
          <Reveal className="role personal">
            <Art motif="flow" seed={11}>
              <div className="win app">
                <Image src="/shots/job-tracker.webp" alt="A Job tracker App the crew built: eleven roles found this week, five shortlisted" width={1019} height={1185} sizes="(max-width: 560px) 84vw, (max-width: 900px) 70vw, 410px" />
              </div>
            </Art>
            <div className="cap">
              <span className="kick"><i />Personal</span>
              <h3>Ask for a job hunt. Get back a tracker that keeps itself current.</h3>
              <p>Crew members click through real sites, fill in forms and build you Apps that keep their data, on your Mac and your iPhone.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function How() {
  return (
    <section id="how">
      <div className="wrap">
        <Head title={<>From a message<br /><em>to finished work.</em></>} lede="No prompts to engineer and no dashboards to set up. Talk to it like a teammate." />
        <Steps />
      </div>
    </section>
  );
}

/** The iPhone app: a lock screen with two crew members waiting on you, by a halftone sun. */
export function Phone() {
  return (
    <section id="phone">
      <div className="wrap phone-sec">
        <Reveal className="txt">
          <span className="kick">Surfers for iPhone</span>
          <h2>Answer from<br /><em>anywhere.</em></h2>
          <p className="lede">A nudge when something is ready or needs you. Merge, approve or reply from the lock screen while your Mac does the work.</p>
          <ul className="ticks">
            <li>Paired to your Mac, sealed end to end</li>
            <li>Every crew member, chat and App in your pocket</li>
            <li>Start new work from the phone</li>
          </ul>
        </Reveal>
        <Reveal>
          <Art motif="halftone" seed={9} className="phone-art">
            <div className="iphone" role="img" aria-label="An iPhone lock screen: Web app says the Safari fix is ready to merge, and Job hunt asks one question before applying.">
              <div className="scr" aria-hidden="true">
                <div className="isl" />
                <div className="date">Friday 5 December</div>
                <time>9:41</time>
                <div className="ntf">
                  <Cat id="british-shorthair" size={36} />
                  <b>Web app <small>now</small></b>
                  <span>Ready: login works on Safari. All 18 tests pass.</span>
                  <div className="acts"><i>Review</i><i className="go">Merge</i></div>
                </div>
                <div className="ntf">
                  <Cat id="siamese" size={36} />
                  <b>Job hunt <small>9 min ago</small></b>
                  <span>One question before I submit Tidepool: is your notice period still 4 weeks?</span>
                </div>
              </div>
            </div>
          </Art>
        </Reveal>
      </div>
    </section>
  );
}

const TRUST: [string, string, 'contour' | 'flow' | 'ripples', number][] = [
  ['Your files stay home', 'Work happens in copies on your Mac. Nothing goes to our servers.', 'contour', 21],
  ['Your plans, not ours', 'Use the Claude, ChatGPT, Grok or Antigravity plan you already have. No markup.', 'flow', 4],
  ['Sealed to your iPhone', 'Mac and phone talk end to end encrypted. The relay can’t read a word.', 'ripples', 17],
];

export function Trust() {
  return (
    <section id="trust">
      <div className="wrap">
        <Head title={<>Stays on <em>your Mac.</em></>} lede="Your files, your accounts and your AI plans. Surfers just gives them a crew." />
        <div className="trust">
          {TRUST.map(([title, text, motif, seed]) => (
            <Reveal key={title} className="tcard">
              <Art motif={motif} seed={seed} />
              <div className="t"><h3>{title}</h3><p>{text}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The close: the mark and the download buttons over the sun setting into the swell. */
export function Finale() {
  return (
    <section className="fin" id="get">
      <div className="wrap">
        <Art motif="sunset" seed={2}>
          <Logo size={84} />
          <h2>Paddle <em>out.</em></h2>
          <p className="lede">Get Surfers on your Mac, then pair your iPhone.</p>
          <div className="ctas">
            <Download kind="mac" />
            <Download kind="ios" look="ghost" />
          </div>
        </Art>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div>
          <Brand />
          <p>A crew for your job and your life.<br />© 2026 Surfers</p>
        </div>
        <div>
          <h4>Product</h4>
          <a href="#crew">Crew</a>
          <a href="#how">How it works</a>
          <a href="#phone">iPhone</a>
          <a href="#trust">Privacy</a>
        </div>
      </div>
    </footer>
  );
}
