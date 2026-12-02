import type { Metadata } from 'next';
import Link from 'next/link';
import { Brand } from '@/components/nav';

export const metadata: Metadata = { title: 'Page not found · Surfers', alternates: { canonical: null } };

/** The 404 page: the sunset, the mark and a way home. */
export default function NotFound() {
  return (
    <main className="lost">
      <Brand href="/" />
      <h1>This page<br /><em>drifted off.</em></h1>
      <p className="lede">There&apos;s nothing at this address.</p>
      <div className="ctas">
        <Link className="pill solid" href="/">Back to Surfers</Link>
      </div>
      <div className="lost-sea" aria-hidden="true"><div className="disc" /></div>
    </main>
  );
}
