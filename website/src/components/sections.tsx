import type { ReactNode } from 'react';
import type { AiId } from '@/lib/ai-logos';
import type { Relief } from '@/lib/art';
import type { CatId } from '@/lib/cat-art';
import { Art } from './art';
import { AiLogo, Cat, Download, WindowsNote } from './bits';
import { Flows } from './flows';
import { Logo } from './logo';
import { Browser } from './browser';
import { Brand } from './nav';
import { Phone } from './phone';
import { Reveal } from './reveal';
import { Subscriptions } from './subscriptions';

/** A section's title, with its second line in the serif italic, and the line beside it. */
function Head({ title, lede }: { title: ReactNode; lede: string }) {
  return (
    <Reveal className="head">
      <h2>{title}</h2>
      <p className="lede">{lede}</p>
    </Reveal>
  );
}

const AIS: [AiId, string][] = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['grok', 'Grok'], ['antigravity', 'Antigravity']];

/** The AI plans you can bring, rolling past. */
export function Plans() {
  return (
    <div className="plans">
      <span className="lbl">Runs on the AI plans you already pay for</span>
      <div className="roll" aria-label={AIS.map((a) => a[1]).join(', ')}>
        <div className="roll-in" aria-hidden="true">
          {[0, 1, 2].map((k) => AIS.map(([id, name]) => <span key={`${k}${id}`} className="ai"><AiLogo id={id} />{name}</span>))}
        </div>
      </div>
    </div>
  );
}

export function How() {
  return (
    <section id="how">
      <div className="wrap">
        <Head title={<>From one message<br /><em>to finished work.</em></>} lede="Pick your side. Each step is the app doing it, from the first message to the result." />
        <Flows />
      </div>
    </section>
  );
}

/** All your AI subscriptions in one place, and a different AI for each crew member. */
export function AiPlans() {
  return (
    <section id="plans">
      <div className="wrap">
        <Head title={<>All your subscriptions.<br /><em>In one place.</em></>} lede="Bring the Claude, ChatGPT, Antigravity and Grok plans you already pay for. Give each crew member the AI that suits it, and see every limit in one spot." />
        <Subscriptions />
      </div>
    </section>
  );
}

const WEB: [string, string][] = [
  ['Your browser, your sign-ins', 'Chrome, Brave and Edge open with a separate Surfers profile, so your own tabs and passwords stay out. On Ego Lite, crew work in Task Spaces of their own.'],
  ['It asks before each new site', 'You say yes once per site. Sign-ins, 2FA and CAPTCHAs come back to you to finish.'],
  ['Or a sandbox of its own', 'A Linux desktop with Chromium in Docker, on your Mac or on your own server. Watch it live or take over.'],
];

/** Crew use a real browser: yours (Chrome, Ego Lite, Brave, Edge) or a sandbox computer. */
export function Web() {
  return (
    <section id="browser">
      <div className="wrap">
        <Head title={<>Uses a real browser.<br /><em>Yours, or its own.</em></>} lede="Crew click through sites, fill in forms and keep your trackers current, in the Chromium browser you already use or in a sandbox computer." />
        <div className="web">
          <Art motif="swell" seed={21} className="web-art"><Browser /></Art>
          <ul className="web-pts">
            {WEB.map(([t, d]) => <Reveal key={t}><li><b>{t}</b><span>{d}</span></li></Reveal>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Real things people hand their crew, rolling by in two rows. */
const ASKS: [CatId, string][] = [
  ['british-shorthair', 'Fix the login button on Safari'],
  ['siamese', 'Tell me when Doomsday tickets open'],
  ['orange-tabby', 'Flights to Lisbon under S$1,400'],
  ['tuxedo', 'How much did I spend on food?'],
  ['ragdoll', 'Find a cheaper car insurance'],
  ['bombay', 'Write the release notes for v2.3'],
  ['calico', 'Plan meals for the week'],
  ['maine-coon', 'Review the open pull requests'],
  ['bengal', 'Watch my shopping list for price drops'],
  ['abyssinian', 'Chase the missing receipts'],
  ['silver-tabby', 'Bump the deps and keep CI green'],
  ['snow-white', 'Draft this week’s newsletter'],
];

export function Asks() {
  const rows = [ASKS.slice(0, 6), ASKS.slice(6)];
  return (
    <section className="asks" aria-label="Things people hand their crew">
      <div className="wrap">
        <Head title={<>Whatever’s on <em>your list.</em></>} lede="Code or chores, one crew member each. They remember how you like things done." />
      </div>
      {rows.map((row, r) => (
        <div key={r} className={r ? 'ask-row rev' : 'ask-row'} aria-hidden="true">
          <div className="ask-in">
            {[...row, ...row, ...row].map(([cat, text], i) => (
              <span key={i} className="ask"><Cat id={cat} size={30} />{text}</span>
            ))}
          </div>
        </div>
      ))}
      <ul className="sr-only">{ASKS.map(([, t]) => <li key={t}>{t}</li>)}</ul>
      <div className="wrap ask-cta">
        <Download kind="mac" />
      </div>
    </section>
  );
}

export function PhoneSection() {
  return (
    <section id="phone">
      <div className="wrap phone-sec">
        <Reveal className="txt">
          <span className="kick">Surfers for iPhone</span>
          <h2>Answer from<br /><em>anywhere.</em></h2>
          <p className="lede">A nudge when something is ready or needs you. Merge, approve or reply from the lock screen while your Mac does the work. Try the buttons.</p>
          <ul className="ticks">
            <li>Paired to your Mac, sealed end to end</li>
            <li>Every crew member, chat and App in your pocket</li>
            <li>Start new work from the phone</li>
          </ul>
          <div className="ctas left"><Download kind="ios" /></div>
        </Reveal>
        <Reveal>
          <Art motif="halftone" seed={9} className="phone-art">
            <Phone />
          </Art>
        </Reveal>
      </div>
    </section>
  );
}

const TRUST: [string, string, Relief][] = [
  ['Your files stay home', 'Work happens in copies on your computer. Nothing goes to our servers.', 'mac'],
  ['Your plans, not ours', 'Use the Claude, ChatGPT, Grok or Antigravity plan you already have. No markup.', 'plans'],
  ['Sealed to your iPhone', 'Mac and phone talk end to end encrypted. The relay can’t read a word.', 'phone'],
];

export function Trust() {
  return (
    <section id="trust">
      <div className="wrap">
        <Head title={<>Stays on <em>your Mac.</em></>} lede="Your files, your accounts and your AI plans. Surfers just gives them a crew." />
        <div className="trust">
          {TRUST.map(([title, text, relief]) => (
            <Reveal key={title} className="tcard">
              <Art relief={relief} />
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
          <p className="lede">Get Surfers on your Mac or Windows PC, then pair your iPhone. Your crew is ready when you are.</p>
          <div className="ctas">
            <Download kind="mac" />
            <Download kind="windows" look="ghost" />
            <Download kind="ios" look="ghost" />
          </div>
          <WindowsNote />
        </Art>
      </div>
    </section>
  );
}

/** A small download bar that rides along once the hero's buttons scroll away (the page script shows it). */
export function DockCta() {
  return (
    <div className="dockcta" id="dockcta">
      <Logo size={24} />
      <span className="dc-t"><b>Surfers</b><small>Your crew, on your computer</small></span>
      <Download kind="mac" short />
    </div>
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
