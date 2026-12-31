import { Ask } from '@/components/ask';
import { Brand } from '@/components/brand';
import { CatClip } from '@/components/cat';
import { Downloads } from '@/components/download';
import { Motion } from '@/components/motion';
import { Pose } from '@/components/pose';
import { Ride } from '@/components/ride';
import { Star } from '@/components/star';
import { Bit } from '@/components/window';
import { APP_SAYS } from '@/lib/app-crew';
import { links } from '@/lib/site';
import { stars } from '@/lib/stars';
import { lie, sit } from '@/lib/surfers';

/** Who takes each question on the landing, in the order of ASKS (lib/asks.ts). */
const TAKERS = [sit('orange'), sit('siamese'), lie('grey')].map((svg, i) => <Pose key={i} svg={svg} />);

/** What the crew can do, one thing per screen. The ids are pieces of the app (lib/app-window.json) and what they say. */
const DOES = [
  { id: 'movie', claim: 'Uses your browser', line: 'Watch it work, or take over.', asked: true },
  { id: 'shop', claim: 'Makes you apps', line: 'Small ones, kept up to date.', asked: true },
  { id: 'hub', claim: 'Ships your code', line: 'Read the change, then merge it.', asked: true },
  { id: 'move', claim: 'Works as a team', line: 'They sort it out between them.' },
  { id: 'trip', claim: 'Comes with you', line: 'The iPhone app is coming soon.', phone: true },
];

/** The iPhone app's own screen, two and three times as large as it is shown. */
const Phone = () => {
  const set = (theme: string) => `/iphone/answered-${theme}-600.webp 600w, /iphone/answered-${theme}-900.webp 900w`;
  return (
    <picture className="shot">
      <source media="(prefers-color-scheme: dark)" srcSet={set('dark')} sizes="248px" />
      {/* The files are already made in the sizes the page needs, light and dark. */}
      <img src="/iphone/answered-light-600.webp" srcSet={set('light')} sizes="248px" width={600} height={1303} alt="" loading="lazy" decoding="async" />
    </picture>
  );
};

export default async function Home() {
  const count = await stars();
  return (
    <div className="page">
      <CatClip />
      <header className="nav wrap">
        <Brand />
        <nav aria-label="Main"><Star count={count} /></nav>
      </header>

      <main>
        <section className="hero">
          <Ride id="top" board />
          <div className="wrap">
            <div className="say">
              <h1><span>Your crew of AI agents. </span><span>Work. Personal. All in one.</span></h1>
              <Downloads />
            </div>
            <Ask cats={TAKERS} />
          </div>
        </section>

        <section className="alone wrap" aria-label="What the crew can do">
          {DOES.map(({ id, claim, line, asked, phone }) => (
            <article key={id} className={id}>
              <div className="words rise">
                <h2>{claim}</h2>
                <p>{line}</p>
                <p className="sr-only">{APP_SAYS[id]}</p>
              </div>
              <div className="thing rise">
                <div className="pool"><Ride id={id} /></div>
                {asked && <div className="said"><Bit what={`said-${id}`} /></div>}
                {phone ? <Phone /> : <div className="made"><Bit what={`made-${id}`} /></div>}
              </div>
            </article>
          ))}
        </section>

        <section className="wrap plain">
          <div className="words rise">
            <h2>Every AI you pay for, in one place.</h2>
            <p>Claude, ChatGPT, Grok, Antigravity and more. Use the plans you already have.</p>
            <p className="sr-only">The app’s Usage screen shows how much of each plan is used and when it resets.</p>
          </div>
          <div className="lone rise"><Bit what="limits" /></div>
        </section>

        <section className="wrap plain">
          <div className="words rise">
            <h2>It all stays on your computer.</h2>
            <p>Free and open source, in beta. For Mac and Windows, and soon for iPhone.</p>
          </div>
          <Downloads />
          <p className="tiny">Windows may warn you, as the beta isn’t code-signed yet: choose More info, then Run anyway.</p>
          <Star count={count} />
        </section>
      </main>

      <div className="end">
        <Ride id="end" board />
        <footer className="wrap">
          <span className="nap"><Pose svg={lie('calico')} /></span>
          <Brand />
          <nav aria-label="Footer">
            <a href={links.releases}>What’s new</a>
            <a href={links.source}>GitHub</a>
          </nav>
          <small>© 2026 Surfers</small>
        </footer>
      </div>
      <Motion />
    </div>
  );
}
