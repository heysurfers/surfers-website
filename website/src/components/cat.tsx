import type { CatId } from '@/lib/cat-art';

/**
 * A crew member's face: one of the app's surfer cats, drawn from the sprite public/cats.svg (made by `make cats`). `size` is in CSS
 * pixels. Kept apart from the drawings so the crew picker, a client component, doesn't carry them in its script.
 *
 * The sprite's symbols have the same viewBox as this svg. A <use> with no place of its own puts the symbol at 0,0, so
 * the face landed up and left of its box by the viewBox's origin (16, 17). Giving the <use> the viewBox's own
 * rectangle puts the face exactly in its box.
 */
export function Cat({ id, size }: { id: CatId; size: number }) {
  return (
    <svg className="face" width={size} height={size} viewBox="16 17 86 86" aria-hidden="true">
      <use href={`/cats.svg#cat-${id}`} x={16} y={17} width={86} height={86} />
    </svg>
  );
}
