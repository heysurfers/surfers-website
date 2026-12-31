import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { REPO_NAME } from './site';

/**
 * How many stars the app's repo has on GitHub. Asked for by the server, at most once an hour, so nobody's browser has to.
 * When GitHub doesn't answer while the site is being built the page goes without the number; later on the error makes Next
 * keep the last page that had it.
 */
export async function stars(): Promise<number> {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO_NAME}`, { headers: { accept: 'application/vnd.github+json' }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`GitHub said ${r.status}`);
    return Number((await r.json()).stargazers_count) || 0;
  } catch (e) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD || process.env.NODE_ENV === 'development') return 0;
    throw e;
  }
}
