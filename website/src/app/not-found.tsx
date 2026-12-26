import type { Metadata } from 'next';
import Link from 'next/link';
import { CatClip } from '@/components/cat';
import { Surfer } from '@/components/surfers';

export const metadata: Metadata = { title: 'Page not found · Surfers', alternates: { canonical: null } };

export default function NotFound() {
  return (
    <main className="wrap lost">
      <CatClip />
      <Surfer />
      <h1>Nothing here.</h1>
      <p className="lede">This address doesn’t lead to a page.</p>
      <Link className="btn" href="/">Back to Surfers</Link>
    </main>
  );
}
