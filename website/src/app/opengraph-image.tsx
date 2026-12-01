import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { APP_CAT, CAT_ART, CAT_CLIP, CAT_VIEWBOX } from '@/lib/cat-art';
import { site } from '@/lib/site';

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The app's surfer cat, as an image the card can draw. */
const cat = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CAT_VIEWBOX}" width="200" height="200"><defs><clipPath id="cat-clip">${CAT_CLIP}</clipPath></defs>${CAT_ART[APP_CAT]}</svg>`;
const catSrc = `data:image/svg+xml;base64,${Buffer.from(cat).toString('base64')}`;

/** The share card: the sunset sky, the sun with the surfer cat on it, and the headline. */
export default async function OpengraphImage() {
  // The site's font at the headline's weight (Instrument Sans, SIL Open Font License, from Google Fonts).
  const font = await readFile(join(process.cwd(), 'src/app/fonts/InstrumentSans-SemiBold.ttf'));
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(180deg,#BFE4E1 0%,#DDEEDD 34%,#FBE5C9 62%,#FAD2B0 100%)',
          color: '#0F1F1C',
          fontFamily: 'Instrument Sans',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 64, fontSize: 40, fontWeight: 600 }}>
          <img src={catSrc} width={56} height={56} alt="" />
          Surfers
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 36, fontSize: 92, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1 }}>
          <span>One chat.</span>
          <span style={{ color: '#E64B23' }}>Many tasks at once.</span>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 360,
            top: 420,
            width: 480,
            height: 480,
            borderRadius: 240,
            background: 'linear-gradient(180deg,#FFB067 0%,#F47A3D 55%,#E64B23 100%)',
          }}
        />
        <img src={catSrc} width={190} height={190} alt="" style={{ position: 'absolute', left: 505, top: 360 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: '#3E9D88' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: '#24826E' }} />
      </div>
    ),
    { ...size, fonts: [{ name: 'Instrument Sans', data: font, weight: 600, style: 'normal' }] },
  );
}
