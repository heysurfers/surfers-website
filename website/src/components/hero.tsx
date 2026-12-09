import { site } from '@/lib/site';
import { Download, WindowsNote } from './bits';
import { Showcase } from './showcase';

/**
 * The top of the page: the promise and the download, then the app itself, playing one crew member's real use case
 * after another. Visitors can click through it before they download.
 */
export function Hero() {
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <div className="hero-top">
          <span className="avail"><i />For Mac, Windows and iPhone · on the AI plan you already pay for</span>
          <h1><span className="hl">Work. Personal.</span><br /><em className="hl d2">All in one.</em></h1>
          <p className="lede hl d3">A crew of AI teammates on your Mac or PC. Hand them the bug fix, the movie tickets, the trip to Lisbon. They work in the background and bring back the finished thing.</p>
          <div className="ctas hl d4" id="hero-cta">
            <Download kind="mac" />
            <Download kind="windows" look="ghost" />
            <Download kind="ios" look="ghost" />
          </div>
          <WindowsNote />
          {site.heroNote && <p className="hero-note">{site.heroNote}</p>}
        </div>
        <Showcase />
      </div>
    </header>
  );
}
