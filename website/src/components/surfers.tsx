import { lie, pair, sit } from '@/lib/surfers';

/** One of the cats (lib/surfers.ts). Company, not content: nothing on the page needs them to be understood. */
export const Pose = ({ svg, className = '' }: { svg: string; className?: string }) => <span className={`pose ${className}`.trim()} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;

/** On the first window, in the order of CAST (lib/stories.ts); then beside each chapter; then at the end of the page. */
export const LEDGE = [sit('silver'), lie('coon'), sit('orange'), lie('grey', true), sit('siamese', true)].map((svg, i) => <Pose key={i} svg={svg} />);
export const COMPANY = [sit('siamese'), lie('coon'), sit('silver', true), pair('abyssinian', 'grey'), sit('orange')].map((svg, i) => <Pose key={i} svg={svg} />);
