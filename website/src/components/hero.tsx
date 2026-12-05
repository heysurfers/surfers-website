import type { AiId } from '@/lib/ai-logos';
import { downloads, heroLine } from '@/lib/site';
import { AiLogo, Download } from './bits';
import { Crew } from './crew';
import { Reveal } from './reveal';

/** The AIs you can bring, in the order the Mac app lists them. */
const AIS: [AiId, string][] = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['grok', 'Grok'], ['antigravity', 'Antigravity']];

/**
 * The top of the page: the promise, then the crew. Picking a crew member shows their face and, for the two with a
 * screen of their own, the real Mac app on that chat. Under it, the AI plans you can bring.
 */
export function Hero() {
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <Reveal className="avail"><i />For Mac and iPhone</Reveal>
        <h1>Work. Personal.<br /><em>All in one.</em></h1>
        <p className="lede">A crew of AI teammates on your Mac. Hand them the bug fix, the job hunt, the trip to Lisbon. They work in the background and bring back the finished thing.</p>
        <div className="ctas">
          {/* While the Mac link is empty, the line below says the app is coming, so a coming-soon button would repeat it. */}
          {downloads.mac && <Download kind="mac" />}
          <a className="pill ghost" href="#how">See how it works</a>
        </div>
        {heroLine() && <p className="hero-note">{heroLine()}</p>}
        <Crew />
        <Reveal className="plans">
          <span className="lbl">Bring the AI plans you already pay for</span>
          {AIS.map(([id, name]) => <span key={id} className="ai"><AiLogo id={id} />{name}</span>)}
        </Reveal>
      </div>
    </header>
  );
}
