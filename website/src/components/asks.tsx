import { Cat, type CatId } from './bits';

type Ask = [CatId, string];

const ROW_1: Ask[] = [
  ['maine-coon', 'Remind me before the aircon filter is due'],
  ['british-shorthair', 'Fix the login bug and open a pull request'],
  ['silver-tabby', 'Find design jobs posted this week'],
  ['calico', 'Mock a new pricing page'],
  ['siamese', "Collect landing pages I'd like"],
  ['orange-tabby', 'Brief me every morning at 7'],
];

const ROW_2: Ask[] = [
  ['tuxedo', 'Track flats under $3k near the park'],
  ['bombay', 'Tidy up the tests before we ship'],
  ['bengal', 'Compare these three laptops'],
  ['abyssinian', 'Plan a long weekend in Lisbon'],
  ['ragdoll', 'Rename the app everywhere'],
  ['snow-white', 'When does the car warranty end?'],
];

/** A row that scrolls forever: the asks twice over, the second copy hidden from screen readers. */
function Track({ asks, rev }: { asks: Ask[]; rev?: boolean }) {
  const pills = (copy: number) =>
    asks.map(([face, text]) => (
      <span key={`${copy}-${text}`} className="ask" aria-hidden={copy ? true : undefined}>
        <Cat id={face} size={26} />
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
