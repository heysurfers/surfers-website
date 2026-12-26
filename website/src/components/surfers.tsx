import { CAT_ART, CAT_CLIP } from '@/lib/cat-art';
import { crewSvg, surferSvg } from '@/lib/surfers';

/** The mascot and the crew (lib/surfers.ts). Company, not content: nothing on the page needs them to be understood. */
export const Surfer = () => <div className="surfer" aria-hidden="true" dangerouslySetInnerHTML={{ __html: surferSvg(CAT_ART, CAT_CLIP) }} />;
export const Crew = () => <div className="crew" aria-hidden="true" dangerouslySetInnerHTML={{ __html: crewSvg(CAT_ART, CAT_CLIP) }} />;
