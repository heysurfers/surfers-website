import { downloads, heroLine } from '@/lib/site';
import { Download, Swell } from './bits';
import { Demo } from './demo';

/**
 * The top of the page: the promise, then the app living one day. The four skies sit on top of each other and the demo
 * picks which shows (data-t), with the sun crossing behind the app. The headline dims "Work." or "Personal." to follow
 * the conversation that is playing (data-kind); both are lit before the first one starts.
 */
export function Hero() {
  return (
    <header className="hero" id="top" data-t="dawn" data-watch>
      <div className="sky dawn" /><div className="sky noon" /><div className="sky sunset" /><div className="sky night" />
      <div className="stars" />
      <div className="wrap hero-in">
        <span className="avail"><i />For Mac and iPhone</span>
        <h1>
          <span className="hw">Work.</span> <span className="hp">Personal.</span><br />
          <span className="ha">
            All in one.
            <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength={1} d="M4 12 Q 22 2 40 12 T 76 12 T 112 12 T 148 12 T 184 12 T 220 12 T 256 12 T 296 12" />
            </svg>
          </span>
        </h1>
        <p className="lede">One crew on your Mac, for the job and for life. Say what you need and they get on with it.</p>
        <div className="ctas">
          {/* While the Mac link is empty, the line below says the app is coming, so a coming-soon button would repeat it. */}
          {downloads.mac && <Download kind="mac" />}
          <a className="pill ghost" href="#demo">Watch a day</a>
        </div>
        {heroLine() && <p className="hero-note">{heroLine()}</p>}
      </div>
      <div className="stage">
        <div className="sun" aria-hidden="true" />
        <Swell />
        <div className="wrap">
          <Demo />
        </div>
      </div>
    </header>
  );
}
