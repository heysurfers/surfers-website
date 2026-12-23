import { downloads } from '@/lib/site';

const APPLE = 'M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.4-3.67zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.67 1.37-.58.67-1.09 1.76-.96 2.79 1.02.08 2.05-.52 2.69-1.27z';
const WINDOWS = 'M3 5.1 10.4 4v7.2H3V5.1zm8.3-1.2L21 2.5v8.7h-9.7V3.9zM3 12.8h7.4V20L3 18.9v-6.1zm8.3 0H21v8.7l-9.7-1.4v-7.3z';

/** Download for Mac and for Windows. The page script puts the visitor's own system first and fills its button. */
export function Downloads() {
  return (
    <div className="downloads">
      <a className="btn mac" href={downloads.mac}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={APPLE} /></svg>
        Download for Mac
      </a>
      <a className="btn windows" href={downloads.windows}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={WINDOWS} /></svg>
        Download for Windows
      </a>
      {/* Shown on phones and tablets only: the installers are no use there. */}
      <button type="button" className="btn send" data-send>Send the link to my computer</button>
    </div>
  );
}
