import type { CSSProperties } from 'react';
import { Brand } from '@/components/brand';
import { CatClip } from '@/components/cat';
import { Downloads } from '@/components/download';
import { Motion } from '@/components/motion';
import { COMPANY, LEDGE, Pose } from '@/components/surfers';
import { Logo } from '@/components/who';
import { Bit, Hero, Stage } from '@/components/window';
import type { AiId } from '@/lib/ai-logos';
import { APP_SAYS } from '@/lib/app-crew';
import { downloads, links } from '@/lib/site';
import { STORIES } from '@/lib/stories';
import { lie, sit } from '@/lib/surfers';

const AIS: [AiId, string][] = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['grok', 'Grok'], ['antigravity', 'Antigravity'], ['opencode', 'OpenCode'], ['openrouter', 'OpenRouter'], ['api', 'Your own API']];
/** The end of the page: who sits where on the sun, in hundredths of the page's width. */
const LAST: [string, number, number, number][] = [[lie('calico'), -34, 7.9, -13], [sit('abyssinian'), -20, 2.7, -7], [sit('siamese'), -6.5, .3, -2], [lie('grey', true), 7, .3, 3], [sit('orange', true), 20.5, 2.8, 8], [lie('coon', true), 34, 7.9, 13]];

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
          <div className="wrap">
            <h1><span>Your crew of AI agents. </span><span>Work. Personal. All in one.</span></h1>
            <Downloads />
            <p className="fine">Free and open source, in beta.</p>
            <Hero cats={LEDGE} />
          </div>
        </section>

        <section className="story" data-at="0" aria-label="What the crew can do">
          <div className="wrap">
            <div className="chapters">
              {STORIES.map((s, i) => (
                <article key={s.id} className="chapter" data-on={i ? undefined : ''}>
                  <div className="words">
                    <h2>{s.claim}</h2>
                    <p>{s.line}</p>
                    <p className="sr-only">{APP_SAYS[s.id]}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="stay"><Stage company={COMPANY} /></div>
          </div>
        </section>

        <section className="wrap plans">
          <div className="head rise">
            <h2>Every AI you pay for, in one place.</h2>
            <p>Use the plans you already have, give each crew member its own AI, and see how much is left. No plan? OpenCode has free models that need no account.</p>
          </div>
          <ul className="ais rise" aria-label="The AIs Surfers runs on">
            {AIS.map(([id, name]) => <li key={id}><Logo id={id} />{name}</li>)}
          </ul>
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
              <div className="shot"><div className="slip talk"><Bit what="emoji" /><Bit what="beside" /></div></div>
              <h3>It listens while it works</h3>
              <p>Say one more thing, or line up what comes next. The work goes on.</p>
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

        <section className="wrap take" id="download">
          <div className="head rise">
            <h2>It all stays on your computer.</h2>
            <div>
              <p>Your chats, files and code live with you. The AI you choose sees what it needs to answer, and we never see any of it.</p>
              <a className="more-link" href={links.source}>The code is open, so you can check</a>
            </div>
          </div>
          <ul className="get rise">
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

      <footer className="wrap">
        <Brand />
        <nav aria-label="Footer">
          <a href={links.releases}>What’s new</a>
          <a href={links.source}>GitHub</a>
        </nav>
        <small>© 2026 Surfers</small>
      </footer>
      <div className="close" aria-hidden="true">
        {LAST.map(([svg, x, y, r]) => <span key={x} style={{ '--x': x, '--y': y, '--r': `${r}deg` } as CSSProperties}><Pose svg={svg} /></span>)}
      </div>

      <Motion />
    </div>
  );
}
