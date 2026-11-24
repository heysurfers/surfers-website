import { Face, type FaceName } from './bits';

type Ask = [FaceName, string];

const ROW_1: Ask[] = [
  ['seal', 'Remind me before the aircon filter is due'],
  ['orange-bird', 'Fix the login bug and open a pull request'],
  ['seagull', 'Find design jobs posted this week'],
  ['parrot', 'Mock a new pricing page'],
  ['yellow-bird', "Collect landing pages I'd like"],
  ['otter', 'Brief me every morning at 7'],
];

const ROW_2: Ask[] = [
  ['turtle', 'Track flats under $3k near the park'],
  ['crab', 'Tidy up the tests before we ship'],
  ['pelican', 'Compare these three laptops'],
  ['surf-dog', 'Plan a long weekend in Lisbon'],
  ['shark', 'Rename the app everywhere'],
  ['seal', 'When does the car warranty end?'],
];

/** A row that scrolls forever: the asks twice over, the second copy hidden from screen readers. */
function Track({ asks, rev }: { asks: Ask[]; rev?: boolean }) {
  const pills = (copy: number) =>
    asks.map(([face, text]) => (
      <span key={`${copy}-${text}`} className="ask" aria-hidden={copy ? true : undefined}>
        <Face name={face} size={26} />
        {text}
      </span>
    ));
  return (
    <div className={rev ? 'track rev' : 'track'}>
      {pills(0)}
      {pills(1)}
    </div>
  );
}

export function Asks() {
  return (
    <div className="asks" data-watch>
      <p>Things people ask</p>
      <Track asks={ROW_1} />
      <Track asks={ROW_2} rev />
    </div>
  );
}
