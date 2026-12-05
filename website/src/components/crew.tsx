'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { CatId } from '@/lib/cat-art';
import { Art } from './art';
import { Lights } from './bits';
import { Cat } from './cat';

type Shot = 'chat' | 'task';

/** The crew in the hero. Job hunt and Web app have a real screen of the Mac app; the others keep the last one shown. */
const CREW: { cat: CatId; name: string; job: string; shot?: Shot }[] = [
  { cat: 'siamese', name: 'Job hunt', job: 'Finding design roles', shot: 'chat' },
  { cat: 'british-shorthair', name: 'Web app', job: 'Fixing login on Safari', shot: 'task' },
  { cat: 'tuxedo', name: 'Money', job: 'Watching the bills' },
  { cat: 'orange-tabby', name: 'Lisbon trip', job: 'Comparing flights' },
  { cat: 'ragdoll', name: 'Home admin', job: 'Renewals on the 14th' },
];

const SHOTS: [Shot, string][] = [
  ['chat', 'The Surfers Mac app on the Job hunt chat: five design roles, a Job tracker App, and a question before it applies'],
  ['task', 'The Surfers Mac app on a Web app task: the login button on Safari is fixed and all tests pass'],
];

/** The crew row, then the engraved swell with the Mac app and the picked crew member's card on it. */
export function Crew() {
  const [at, setAt] = useState(0);
  const [shot, setShot] = useState<Shot>('chat');
  const mate = CREW[at];
  const pick = (i: number) => {
    setAt(i);
    const s = CREW[i].shot;
    if (s) setShot(s);
  };

  return (
    <>
      <div className="crew rv" id="crew" role="group" aria-label="Your crew">
        {CREW.map((c, i) => (
          <button key={c.cat} type="button" className="mate" aria-pressed={i === at} onClick={() => pick(i)}>
            <Cat id={c.cat} size={38} />
            <span><b>{c.name}</b><small>{c.job}</small></span>
          </button>
        ))}
      </div>
      <Art motif="swell" seed={7} className="stage rv">
        <div className="win">
          {SHOTS.map(([s, alt], i) => (
            <Image
              key={s}
              className={s === shot ? 'shot' : 'shot off'}
              src={`/shots/${s}.webp`}
              alt={alt}
              width={1600}
              height={1000}
              sizes="(max-width: 900px) 100vw, 780px"
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : undefined}
              aria-hidden={s !== shot}
            />
          ))}
          <Lights />
        </div>
        <div className="idcard">
          <span className="big"><Cat key={mate.cat} id={mate.cat} size={160} /></span>
          <div><h3>{mate.name}</h3><p>{mate.job}</p></div>
          <div className="chips">
            {CREW.map((c, i) => (
              <button key={c.cat} type="button" aria-label={c.name} aria-pressed={i === at} onClick={() => pick(i)}>
                <Cat id={c.cat} size={34} />
              </button>
            ))}
          </div>
        </div>
        <div className="tag" aria-hidden="true">Meet your crew</div>
      </Art>
    </>
  );
}
