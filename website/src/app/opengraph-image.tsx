import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { APP_CREW } from '@/lib/app-crew';
import { CAT_ART, CAT_CLIP, CAT_VIEWBOX, type CatId } from '@/lib/cat-art';
import { logoSvg } from '@/lib/logo';
import { site } from '@/lib/site';

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const src = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const cat = (id: CatId) => src(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CAT_VIEWBOX}"><defs><clipPath id="cat-clip">${CAT_CLIP}</clipPath></defs>${CAT_ART[id]}</svg>`);

/** The share card: the headline, and the crew looking over the card's bottom edge. */
export default async function OpengraphImage() {
  // The site's font at the headline's weight (Instrument Sans, SIL Open Font License, from Google Fonts).
  const font = await readFile(join(process.cwd(), 'src/app/fonts/InstrumentSans-SemiBold.ttf'));
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', background: '#FAFAF9', color: '#141518', fontFamily: 'Instrument Sans', padding: '56px 72px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 36 }}>
          <img src={src(logoSvg('#141518'))} width={52} height={52} alt="" />
          Surfers
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 40, fontSize: 128, letterSpacing: '-0.05em', lineHeight: 0.98 }}>
          <span>Work. Personal.</span>
          <span>All in one.</span>
        </div>
        <div style={{ position: 'absolute', left: 72, top: 482, display: 'flex', gap: 26 }}>
          {APP_CREW.map((c, i) => <img key={c.id} src={cat(c.cat)} width={190} height={190} alt="" style={{ marginTop: i ? 20 : -14 }} />)}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Instrument Sans', data: font, weight: 600, style: 'normal' }] },
  );
}
