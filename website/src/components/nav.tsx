import { Download } from './bits';
import { Logo } from './logo';

/** The top bar: the mark and one button. It gets its background once the page scrolls (set by the page script). */
export function Nav() {
  return (
    <div className="nav" suppressHydrationWarning>
      <div className="wrap">
        <nav>
          <Brand />
          <Download kind="mac" short />
        </nav>
      </div>
    </div>
  );
}

/** The logo and "Surfers" in Pacifico, the wordmark's font in the Mac app. */
export function Brand({ href = '#top' }: { href?: string }) {
  return (
    <a className="brand" href={href}>
      <Logo size={30} />
      <span className="word">Surfers</span>
    </a>
  );
}
