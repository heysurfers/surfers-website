import { APP_CAT } from '@/lib/cat-art';
import { Cat, type CatId, Download, Waves } from './bits';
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
        <Reveal
          role="img"
          label="A spot card mock opens beside the chat. Two notes are pinned on it, make the arrow bigger and make this sunset orange; they are sent, and version 2 comes back with both changes."
        >
          <PinDemo />
        </Reveal>
      </div>
    </section>
  );
}

export function Trust() {
  return (
    <div className="wrap">
      <Reveal className="trust">
        <div><h3>Stays on your Mac</h3><p>Your files, Apps and memory live on your own disk.</p></div>
        <div><h3>Use the AI you already pay for</h3><p>Each task can run on Claude, ChatGPT or Antigravity, with your own plan.</p></div>
        <div><h3>Private on your phone</h3><p>Your Mac and iPhone talk over an encrypted link no one else can read.</p></div>
      </Reveal>
    </div>
  );
}

const RIDERS: CatId[] = ['maine-coon', 'calico', APP_CAT, 'orange-tabby', 'silver-tabby'];

export function Finale() {
  return (
    <div className="fin" id="get" data-watch>
      <div className="wrap">
        <h2>Paddle out.</h2>
        <p className="lede">Get Surfers on your Mac, then pair your iPhone.</p>
        <div className="ctas">
          <Download kind="mac" />
          <Download kind="ios" look="soft" />
        </div>
      </div>
      <div className="fin-sea" aria-hidden="true">
        <div className="sun" />
        <div className="riders">
          {RIDERS.map((id) => (
            <span key={id} className="rider"><Cat id={id} size={64} /></span>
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
        <nav className="foot-links" aria-label="On this page">
          <a href="#pin">Pin notes</a>
          <a href="#more">What it can do</a>
          <a href="#iphone">iPhone</a>
          <a href="#get">Get Surfers</a>
        </nav>
        <span>© 2026</span>
      </div>
    </footer>
  );
}
