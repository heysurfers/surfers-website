import { downloadHref } from '@/lib/site';
import { AppleIcon, Face, type FaceName, Waves } from './bits';
import { Brand } from './nav';
import { PinDemo } from './pin-demo';
import { Reveal } from './reveal';

export function PinSection() {
  return (
    <section id="pin" data-watch>
      <div className="wrap">
        <Reveal className="head">
          <h2>Point at what&apos;s off.<br /><em>Get the next version.</em></h2>
          <p className="lede">Mocks and pages open beside the chat. Click to pin your notes, send them, and a new version comes back.</p>
        </Reveal>
        <PinDemo />
      </div>
    </section>
  );
}

export function Trust() {
  return (
    <div className="wrap">
      <Reveal className="trust">
        <div><b>Stays on your Mac</b><p>Your files, results and memory live on your own disk.</p></div>
        <div><b>Use the AI you already pay for</b><p>Each task can run on Claude, ChatGPT or Antigravity, with your own plan.</p></div>
        <div><b>Private on your phone</b><p>Your Mac and iPhone talk over an encrypted link no one else can read.</p></div>
      </Reveal>
    </div>
  );
}

const RIDERS: FaceName[] = ['seal', 'orange-bird', 'penguin', 'yellow-bird', 'seagull'];

export function Finale() {
  return (
    <div className="fin" id="get" data-watch>
      <div className="wrap">
        <h2>Paddle out.</h2>
        <p className="lede">Get Surfers on your Mac, then pair your iPhone.</p>
        <div className="ctas">
          <a className="pill ink" href={downloadHref('mac')}><AppleIcon />Download for Mac</a>
          <a className="pill soft" href={downloadHref('ios')}>Get the iPhone app</a>
        </div>
      </div>
      <div className="fin-sea" aria-hidden="true">
        <div className="sun" />
        <div className="riders">
          {RIDERS.map((name) => (
            <span key={name} className="rider"><Face name={name} size={64} /></span>
          ))}
        </div>
        <Waves />
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Brand />
        <span>© 2026</span>
      </div>
    </footer>
  );
}
