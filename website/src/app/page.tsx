import { Fragment, type CSSProperties } from 'react';
import { Art } from '@/components/art';
import { Brand } from '@/components/brand';
import { Cat, CatClip } from '@/components/cat';
import { Downloads } from '@/components/download';
import { Motion } from '@/components/motion';
import { Crew, Surfer } from '@/components/surfers';
import { Bit, Show } from '@/components/window';
import { AI_LOGOS, type AiId } from '@/lib/ai-logos';
import { downloads, links } from '@/lib/site';
import { STORIES } from '@/lib/stories';

const AIS: [AiId, string][] = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['grok', 'Grok'], ['antigravity', 'Antigravity']];

/** A headline whose words come up one after another. */
const Words = ({ children }: { children: string[] }) => children.map((w, i) => <Fragment key={w}>{i ? ' ' : ''}<span className="w"><span style={{ '--i': i } as CSSProperties}>{w}</span></span></Fragment>);

export default function Home() {
  return (
    <div className="page">
      <a className="skip" href="#main">Skip to the page</a>
      <CatClip />

      <header className="nav wrap">
        <Brand />
        <nav aria-label="Main">
          <a href={links.releases}>What’s new</a>
          <a href={links.source}>GitHub</a>
        </nav>
        <a className="btn small" href="#download">Download</a>
      </header>

      <main id="main">
        <section className="hero">
          <div className="scene" aria-hidden="true">
            <Art name="sea" sizes="(max-width: 760px) 600px, max(100vw, 1360px)" />
          </div>
          <div className="wrap">
            <h1><Words>{['Work.', 'Personal.', 'All in one.']}</Words></h1>
            <div className="say">
              <p className="lede">Surfers is an app with a crew of AI teammates in it. They use your browser, your files and your code, and come back with the job done.</p>
              <div className="get-it">
                <Downloads />
                <p className="fine">Free and open source, in beta.</p>
              </div>
              <div className="above" aria-hidden="true"><Art name="sky" sizes="(max-width: 760px) 600px, max(100vw, 1360px)" first /></div>
              <Surfer />
            </div>
            <Show faces={STORIES.map((s) => <Fragment key={s.id}>{s.cats.map((c) => <Cat key={c} id={c} />)}</Fragment>)} />
          </div>
        </section>

        <section className="wrap plans">
          <div className="head rise">
            <h2>Every AI you pay for, in one place.</h2>
            <div>
              <p>Use the plans you already have, give each crew member its own AI, and watch your limits in one place.</p>
              <ul className="ais" aria-label="The AIs Surfers runs on">
                {AIS.map(([id, name]) => <li key={id}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={AI_LOGOS[id]} /></svg>{name}</li>)}
              </ul>
            </div>
          </div>
          <div className="desk rise">
            <Bit what="limits" />
            <div className="pop"><Bit what="ais" /></div>
          </div>
          <p className="sr-only">The app’s Usage screen: how much of each plan is used and when it resets, with the list of AIs a crew member can run on.</p>
        </section>

        <section className="wrap">
          <h2 className="rise">You stay in charge.</h2>
          <ul className="cards">
            <li className="rise">
              <div className="shot"><div className="slip"><Bit what="ask" /></div></div>
              <h3>It asks first</h3>
              <p>When it needs a site it hasn’t used before, it stops and asks you.</p>
            </li>
            <li className="rise">
              <div className="shot"><div className="slip"><Bit what="routines" /></div></div>
              <h3>It keeps the hours you set</h3>
              <p>Every morning, every Friday, whenever. You hear from it when something changed.</p>
            </li>
            <li className="rise">
              <div className="shot"><div className="slip code"><Bit what="note" /></div></div>
              <h3>It takes notes</h3>
              <p>Click a line of code, say what you’d change, and send all your notes at once.</p>
            </li>
          </ul>
        </section>

        <section className="wrap get" id="download">
          <div className="head rise">
            <h2>It all stays on your computer.</h2>
            <div>
              <p>Your chats, files and code live with you. The AI you choose sees what it needs to answer, and we never see any of it.</p>
              <a className="more-link" href={links.source}>The code is open, so you can check</a>
            </div>
          </div>
          <ul className="rise">
            <li>
              <b>Mac</b>
              <span>Apple chips and Intel, notarized by Apple.</span>
              <a className="btn" href={downloads.mac}>Download<i className="sr-only"> for Mac</i></a>
            </li>
            <li>
              <b>Windows</b>
              <span>64-bit. The beta isn’t code-signed yet: if Windows stops it, choose More info, then Run anyway.</span>
              <a className="btn" href={downloads.windows}>Download<i className="sr-only"> for Windows</i></a>
            </li>
            <li>
              <b>iPhone</b>
              <span>Works together with your computer.</span>
              {downloads.iphone ? <a className="btn" href={downloads.iphone}>Get the app</a> : <em>Coming soon</em>}
            </li>
          </ul>
        </section>
      </main>

      <Crew />
      <footer className="wrap">
        <Brand />
        <nav aria-label="Footer">
          <a href={links.releases}>What’s new</a>
          <a href={links.source}>GitHub</a>
        </nav>
        <small>© 2026 Surfers</small>
      </footer>

      <Motion />
    </div>
  );
}
