/** The page's painted pictures (scripts/art), each by day and at dusk, in the two widths they are saved in. */
const PICTURES = {
  sky: [2400, 1200, 1040 / 2400],
  sea: [2400, 1200, 760 / 2400],
} as const;

/** One of them. They are scenery: nothing on the page needs them to be understood. `sizes` is how wide it is shown;
 *  `first` is for the one the first screen waits for. */
export function Art({ name, sizes, lazy, first }: { name: keyof typeof PICTURES; sizes: string; lazy?: boolean; first?: boolean }) {
  const [big, small, tall] = PICTURES[name];
  const set = (time: string) => `/art/${name}-${time}-${small}.webp ${small}w, /art/${name}-${time}-${big}.webp ${big}w`;
  return (
    <picture className={`art ${name}`}>
      <source media="(prefers-color-scheme: dark)" srcSet={set('dusk')} sizes={sizes} />
      {/* The files are already made in the sizes the page needs, light and dark. */}
      <img src={`/art/${name}-day-${small}.webp`} srcSet={set('day')} sizes={sizes} width={big} height={Math.round(big * tall)} alt="" decoding="async" loading={lazy ? 'lazy' : undefined} fetchPriority={first ? 'high' : undefined} />
    </picture>
  );
}
