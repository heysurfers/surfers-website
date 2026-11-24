'use client';

import { useEffect, useState } from 'react';
import { downloadHref } from '@/lib/site';
import { Face } from './bits';

export function Nav() {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const onScroll = () => setStuck(scrollY > 8);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={stuck ? 'nav stuck' : 'nav'}>
      <div className="wrap">
        <nav>
          <Brand />
          <div className="links">
            <a href="#pin">Pin notes</a>
            <a href="#more">What it can do</a>
            <a href="#iphone">iPhone</a>
          </div>
          <a className="pill ink sm" href={downloadHref('mac')}>Download</a>
        </nav>
      </div>
    </div>
  );
}

export function Brand() {
  return (
    <a className="brand" href="#top">
      <Face name="penguin" size={30} />
      Surfers
    </a>
  );
}
