import { Download } from './bits';
import { Logo } from './logo';

const LINKS = [
  ['#crew', 'Crew'],
  ['#how', 'How it works'],
  ['#plans', 'AI plans'],
  ['#browser', 'Browser'],
  ['#phone', 'iPhone'],
  ['#trust', 'Privacy'],
];

/** The top bar: the mark, the page's sections and one button, over frosted paper. */
export function Nav() {
  return (
    <div className="nav">
      <div className="wrap">
        <nav>
          <Brand />
          <div className="links">
            {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </div>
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
