import { LOGO_TILT, LOGO_VIEWBOX, logoPath } from '@/lib/logo';

/** The Surfers logo in the current text colour, with whatever is behind it showing through the eyes. `size` is in CSS pixels. */
export function Logo({ size }: { size: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox={LOGO_VIEWBOX} aria-hidden="true">
      <path transform={LOGO_TILT} fill="currentColor" fillRule="evenodd" d={logoPath(size <= 32)} />
    </svg>
  );
}
