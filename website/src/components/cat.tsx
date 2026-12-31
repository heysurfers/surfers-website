import { CAT_CLIP } from '@/lib/cat-art';

/** The outline every cat is cut to. Once on the page, before the cats. */
export function CatClip() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs><clipPath id="cat-clip" dangerouslySetInnerHTML={{ __html: CAT_CLIP }} /></defs>
    </svg>
  );
}
