import type { ReactNode } from 'react';
import { Brand } from '@/components/brand';
import { Cat, CatClip } from '@/components/cat';
import { Downloads } from '@/components/download';
import { LiveWindow, StillWindow } from '@/components/window';
import { AI_LOGOS, type AiId } from '@/lib/ai-logos';
import { APP_CREW } from '@/lib/app-crew';
import { downloads, links } from '@/lib/site';

const AIS: [AiId, string][] = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['grok', 'Grok'], ['antigravity', 'Antigravity']];

const JOBS: [string, string][] = [
  ['A copy of its own', 'Every request becomes a job in its own copy of the repo. Run several at once; your branch stays as you left it.'],
  ['Notes on the line', 'Click a line, say what you’d change, and send all your notes as one message.'],
  ['Merge when you’re happy', 'Checks, files and reviews sit beside the chat, for GitHub and Bitbucket.'],
];

const MORE: [ReactNode, string][] = [
  ['Apps that keep their data', 'Ask for a tracker and get a small App you can open any time. Your crew keeps it up to date.'],
  ['Routines', 'Every morning, every Friday, or when a pull request changes. You hear about it when something is new.'],
  ['A real browser', 'They can click through sites in a browser on your Mac, or in a sandbox. Sign-ins come back to you.'],
  ['Groups', 'Put several of them in one chat. Mention one by name, or ask everybody.'],
  ['Memory you can read', 'What they learn about how you like things goes into short files you can edit or delete.'],
  [<>One yellow dot <i className="dot" key="dot" /></>, 'Yellow means somebody needs you. It never means anything else.'],
];

/** A section's opening: what it is on the left, a few words about it on the right. */
function Head({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="head">
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

function Phone({ shot, alt }: { shot: string; alt: string }) {
  const set = (theme: string) => `/iphone/${shot}-${theme}-660.webp 660w, /iphone/${shot}-${theme}-990.webp 990w`;
  return (
    <picture className="phone">
      <source media="(prefers-color-scheme: dark)" srcSet={set('dark')} sizes="264px" />
      {/* The files are already made in the sizes the page needs, light and dark. */}
      <img src={`/iphone/${shot}-light-660.webp`} srcSet={set('light')} sizes="264px" width={330} height={717} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to the page</a>
      <CatClip />
      <header className="nav">
        <div className="wrap">
          <Brand />
          <nav aria-label="Main">
            <a href="#projects">Projects</a>
            <a href="#iphone">iPhone</a>
            <a href={links.releases}>What’s new</a>
            <a href={links.source}>GitHub</a>
          </nav>
          <a className="btn small" href="#download">Download</a>
        </div>
      </header>

      <main id="main">
        <section className="hero wrap">
          <div className="top">
            <h1>Work. Personal. <br />All in one.</h1>
            <div>
              <p className="lede">A crew of AI teammates that works on your own computer. Ask for flights, a price watch or a bug fix, and come back to it done.</p>
              <Downloads />
              <p className="fine">Free and open source, in beta.</p>
            </div>
          </div>
          <LiveWindow cats={APP_CREW.map((c) => <Cat key={c.id} id={c.cat} />)} />
          <p className="fine under">This is the app itself, with a made-up crew. Pick a cat, a chat or an answer.</p>
        </section>

        <section className="ais wrap" aria-label="The AIs Surfers runs on">
          <p>Runs on the AI plan you already have.</p>
          <ul>
            {AIS.map(([id, name]) => (
              <li key={id}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={AI_LOGOS[id]} /></svg>{name}</li>
            ))}
          </ul>
        </section>

        <section id="projects" className="wrap">
          <Head title="Projects, for the code.">Give a crew member a repo and it becomes a project. Say what you want built, then read the change and merge it without leaving the chat.</Head>
          <StillWindow which="projects" />
          <p className="sr-only">The Projects list with a job open: its checklist is done, its pull request is ready to merge, and a note sits on one line of the change.</p>
          <dl className="three">
            {JOBS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </section>

        <section id="crews" className="wrap">
          <Head title="Crews, for the rest.">One cat for the trip, one for the bills, one for Saturday’s film. Each has its own chat, its own memory and the AI you pick for it.</Head>
          <dl className="three more">
            {MORE.map(([t, d]) => <div key={d}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </section>

        <section id="iphone" className="wrap pocket">
          <div>
            <h2>The same crew, in your pocket.</h2>
            <p>Answer a question, start something new or approve a merge from your iPhone. Your computer does the work, and what passes between the two is sealed end to end.</p>
            {downloads.iphone ? <a className="btn" href={downloads.iphone}>Get it for iPhone</a> : <p className="soon">iPhone app coming soon</p>}
          </div>
          <div className="phones">
            <Phone shot="crews" alt="Surfers on iPhone: one job needs an answer, with the crew’s chats below it." />
            <Phone shot="chat" alt="The Lisbon trip chat on iPhone, with three flights and a question." />
          </div>
        </section>

        <section className="wrap home">
          <p>
            Your chats, files and code stay on your computer. The AI you choose sees what it needs to answer. We never see any of it.
            {' '}<span>The code is open, so you can check.</span>
          </p>
          <a className="more-link" href={links.source}>Read the source</a>
        </section>

        <section id="download" className="wrap get">
          <h2>Get Surfers.</h2>
          <ul>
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
    </>
  );
}
