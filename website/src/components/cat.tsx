import type { CatId } from '@/lib/cat-art';

/**
 * A crew member's face: one of the app's surfer cats, drawn from the page's sprite (CatSprite). `size` is in CSS
 * pixels. Kept apart from the drawings so the pin demo, a client component, doesn't carry them in its script.
 */
export function Cat({ id, size }: { id: CatId; size: number }) {
  return (
    <svg className="face" width={size} height={size} viewBox="16 17 86 86" aria-hidden="true">
      <use href={`#cat-${id}`} />
    </svg>
  );
}
