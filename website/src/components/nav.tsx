import { APP_CAT } from '@/lib/cat-art';
import { Cat, Download } from './bits';

/** The top bar. It gets its background once the page scrolls (set by the page script). */
export function Nav() {
  return (
    <div className="nav" suppressHydrationWarning>
      <div className="wrap">
        <nav>
          <Brand />
          <div className="links">
            <a href="#pin">Pin notes</a>
            <a href="#more">What it can do</a>
            <a href="#iphone">iPhone</a>
          </div>
          <Download kind="mac" short />
        </nav>
      </div>
    </div>
  );
}

export function Brand({ href = '#top' }: { href?: string }) {
  return (
    <a className="brand" href={href}>
      <Cat id={APP_CAT} size={30} />
      Surfers
    </a>
  );
}
