import type { Metadata } from 'next';
import Link from 'next/link';
import { Art } from '@/components/art';
import { Brand } from '@/components/nav';

export const metadata: Metadata = { title: 'Page not found · Surfers', alternates: { canonical: null } };

/** The 404 page: the mark, a way home and the sun setting into the engraved swell. */
export default function NotFound() {
  return (
    <main className="lost">
      <Art motif="sunset" seed={13}>
        <Brand href="/" />
        <h1>This page<br /><em>drifted off.</em></h1>
        <p className="lede">There&apos;s nothing at this address.</p>
        <div className="ctas">
          <Link className="pill solid" href="/">Back to Surfers</Link>
        </div>
      </Art>
    </main>
  );
}
