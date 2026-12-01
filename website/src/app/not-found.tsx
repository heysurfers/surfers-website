import type { Metadata } from 'next';
import { Waves } from '@/components/bits';
import Link from 'next/link';
import { Brand } from '@/components/nav';

export const metadata: Metadata = { title: 'Page not found · Surfers', alternates: { canonical: null } };

/** The 404 page: the sky, the mark and a way home. */
export default function NotFound() {
  return (
    <main className="lost">
      <Brand href="/" />
      <h1>This page<br /><em>drifted off.</em></h1>
      <p className="lede">There&apos;s nothing at this address.</p>
      <div className="ctas">
        <Link className="pill ink" href="/">Back to Surfers</Link>
      </div>
      <div className="lost-sea" aria-hidden="true">
        <div className="sun" />
        <Waves />
      </div>
    </main>
  );
}
