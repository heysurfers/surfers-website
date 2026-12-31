/** One of the cats (lib/surfers.ts). Company, not content: nothing on the page needs them to be understood. */
export const Pose = ({ svg }: { svg: string }) => <span className="pose" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
