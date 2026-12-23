import { CAT_ART, CAT_CLIP, CAT_VIEWBOX, type CatId } from '@/lib/cat-art';

/** The two eyes in the app's drawing, wrapped so they can look around and blink (use-eyes.ts). */
const EYES = /(<rect x="54\.2"[^>]*><\/rect><rect x="76\.0"[^>]*><\/rect>)/;

/** The outline every cat is cut to. Once on the page, before the cats. */
export function CatClip() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs><clipPath id="cat-clip" dangerouslySetInnerHTML={{ __html: CAT_CLIP }} /></defs>
    </svg>
  );
}

/** A crew member's face, the app's own drawing. */
export function Cat({ id }: { id: CatId }) {
  return (
    <svg className="cat" viewBox={CAT_VIEWBOX} aria-hidden="true" dangerouslySetInnerHTML={{ __html: CAT_ART[id].replace(EYES, '<g class="eyes"><g class="lids">$1</g></g>') }} />
  );
}
